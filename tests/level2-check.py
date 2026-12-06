import os, sys, tempfile, threading
from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright, expect
from werkzeug.serving import make_server
root=Path.cwd()
shots=root/'level2-screenshots'
shots.mkdir(exist_ok=True)
os.environ['SECRET_KEY']='test-only-'+os.urandom(32).hex()
sys.path.insert(0,str(root/'WebDev-L2-LoginAuthentication'))
from app import app
from functools import partial
static=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=str(root)))
threading.Thread(target=static.serve_forever,daemon=True).start()
with tempfile.TemporaryDirectory() as tmp:
    os.chdir(tmp)
    auth=make_server('127.0.0.1',0,app)
    threading.Thread(target=auth.serve_forever,daemon=True).start()
    with sync_playwright() as pw:
        browser=pw.chromium.launch()
        page=browser.new_page()
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        base=f'http://127.0.0.1:{static.server_port}'
        urls={'calculator':base+'/WebDev-L2-Calculator/','tribute':base+'/WebDev-L2-TributePage/','todo':base+'/WebDev-L2-TodoApp/','login':f'http://127.0.0.1:{auth.server_port}/'}
        for name,url in urls.items():
            for width in (320,390,1440):
                page.set_viewport_size({'width':width,'height':900})
                assert page.goto(url).ok
                assert page.locator('h1').is_visible()
                assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'),(name,width)
                if width!=320: page.screenshot(path=str(shots/f'{name}-{width}.png'),full_page=True)
        page.goto(urls['calculator'])
        for expression,expected in [('2+3*4','14'),('(2+3)*4','20'),('1/0','Invalid expression'),('-2+3','1')]:
            page.get_by_role('button',name='C',exact=True).click()
            page.keyboard.type(expression)
            page.get_by_role('button',name='=',exact=True).click()
            expect(page.locator('#result')).to_have_text(expected)
        page.get_by_role('button',name='C',exact=True).click()
        for symbol in ('5','+','3','×','2','='):
            page.get_by_role('button',name=symbol,exact=True).click()
        expect(page.locator('#result')).to_have_text('11')
        page.screenshot(path=str(shots/'calculator-history.png'),full_page=True)

        page.goto(urls['tribute'])
        assert page.get_by_role('img',name='Official portrait of A. P. J. Abdul Kalam').evaluate('image => image.complete && image.naturalWidth > 0')
        expect(page.locator('.bio-copy p')).to_have_count(4)
        expect(page.locator('blockquote')).to_be_visible()

        page.goto(urls['todo'])
        expect(page.locator('#pending-empty')).to_be_visible()
        expect(page.locator('#completed-empty')).to_be_visible()
        page.locator('#task').fill('Test task')
        page.get_by_role('button',name='Add Task').click()
        page.reload()
        expect(page.locator('#list')).to_contain_text('Test task')
        expect(page.locator('#pending-count')).to_have_text('1 pending')
        page.get_by_role('button',name='Edit',exact=True).click()
        expect(page.locator('#list .inline-editor')).to_be_visible()
        page.get_by_label('Edit task text').fill('Updated task')
        page.get_by_role('button',name='Save task',exact=True).click()
        expect(page.locator('#list')).to_contain_text('Updated task')
        page.get_by_role('checkbox').check()
        expect(page.locator('#list li')).to_have_count(0)
        expect(page.locator('#completed-list')).to_contain_text('Updated task')
        expect(page.locator('#completed-count')).to_have_text('1 completed')
        expect(page.locator('#pending-count')).to_have_text('0 pending')
        page.locator('#task').fill('Another pending task')
        page.get_by_role('button',name='Add Task').click()
        page.screenshot(path=str(shots/'todo-list-states.png'),full_page=True)
        page.locator('#completed-list').get_by_role('button',name='Delete').click()
        expect(page.locator('#completed-list li')).to_have_count(0)
        expect(page.locator('#completed-empty')).to_be_visible()

        page.goto(urls['login']+'dashboard')
        expect(page).to_have_url(urls['login']+'login')
        page.get_by_role('link',name='Create an account').click()
        page.get_by_label('Email').fill('test@example.com')
        page.get_by_label('Password').fill('pizzapie')
        page.get_by_role('button',name='Register').click()
        expect(page.get_by_role('alert')).to_contain_text('at least one number')
        page.get_by_label('Email').fill('test@example.com')
        page.get_by_label('Password').fill('Test1234')
        page.get_by_role('button',name='Register').click()
        expect(page.get_by_role('status')).to_contain_text('Account created')
        page.get_by_role('link',name='Create an account').click()
        page.get_by_label('Email').fill('test@example.com')
        page.get_by_label('Password').fill('Test1234')
        page.get_by_role('button',name='Register').click()
        expect(page.get_by_role('alert')).to_contain_text('already exists')
        page.get_by_role('link',name='Back to sign in').click()
        page.get_by_label('Email').fill('test@example.com')
        page.get_by_label('Password').fill('Incorrect123')
        page.get_by_role('button',name='Sign in').click()
        expect(page.get_by_role('alert')).to_have_text('Invalid email or password.')
        page.get_by_label('Email').fill('test@example.com')
        page.get_by_label('Password').fill('Test1234')
        page.get_by_role('button',name='Sign in').click()
        expect(page).to_have_url(urls['login']+'dashboard')
        expect(page.locator('main')).to_contain_text('Private dashboard')
        page.screenshot(path=str(shots/'login-private-dashboard.png'),full_page=True)
        page.get_by_role('button',name='Sign out').click()
        expect(page.get_by_role('button',name='Sign in')).to_be_visible()
        page.goto(urls['login']+'dashboard')
        expect(page).to_have_url(urls['login']+'login')
        assert not errors,errors
        browser.close()
    auth.shutdown()
    os.chdir(root)
static.shutdown()
print('Level 2 browser checks passed')
