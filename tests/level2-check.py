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
            page.get_by_role('button',name='AC',exact=True).click()
            page.keyboard.type(expression)
            page.get_by_role('button',name='=',exact=True).click()
            expect(page.locator('#result')).to_have_text(expected)
        page.goto(urls['todo'])
        page.locator('#task').fill('Test task')
        page.get_by_role('button',name='Add task').click()
        page.reload()
        expect(page.locator('#list')).to_contain_text('Test task')
        page.get_by_role('checkbox').check()
        expect(page.locator('#count')).to_have_text('1 / 1 completed')
        page.get_by_role('button',name='Delete').click()
        expect(page.locator('#list li')).to_have_count(0)
        page.goto(urls['login'])
        page.get_by_label('Email').fill('test@example.com')
        page.get_by_label('Password').fill('TestPassword123!')
        page.get_by_role('button',name='Register').click()
        expect(page.locator('main')).to_contain_text('Account created')
        page.get_by_label('Email').fill('test@example.com')
        page.get_by_label('Password').fill('TestPassword123!')
        page.get_by_role('button',name='Sign in').click()
        expect(page.locator('main')).to_contain_text('Private dashboard')
        page.get_by_role('button',name='Sign out').click()
        expect(page.get_by_role('button',name='Sign in')).to_be_visible()
        assert not errors,errors
        browser.close()
    auth.shutdown()
    os.chdir(root)
static.shutdown()
print('Level 2 browser checks passed')
