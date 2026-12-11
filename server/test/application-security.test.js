import assert from 'node:assert/strict';
import { test } from 'node:test';
import { randomBytes } from 'node:crypto';
import app from '../app.js';
import { renderResumeHtml } from '../templates/resumeTemplates.js';
import { databaseOptions } from '../config/db.js';
import { errorHandler } from '../middlewares/errorMiddleware.js';

test('resume data is escaped in every text field and unsafe CSS is rejected', () => {
  const value = '<script>test</script>&"';
  const personalInfo = Object.fromEntries(['fullName','email','phone','location','github','linkedin','summary'].map(k => [k,value]));
  const profile = { personalInfo, experiences: [{role:value,company:value,startDate:value,endDate:value,highlights:[value]}],
    projects:[{id:1,title:value,description:value,stars:value,technologies:[value]},{id:2,title:'Excluded'}], skills:[value,{name:value}] };
  const html = renderResumeHtml(profile, { targetRole:value, primaryColor:'red;}</style><script>test</script>', selectedProjectIds:[1] });
  assert.doesNotMatch(html, /<script>|Excluded|red;}/);
  assert.equal((html.match(/&lt;script&gt;test&lt;\/script&gt;&amp;&quot;/g) || []).length, 21);
  assert.match(html, /color: #0f172a/);
  assert.match(renderResumeHtml({}, {primaryColor:'#123abc'}), /color: #123abc/);
  assert.throws(() => renderResumeHtml({}, {selectedProjectIds:'1'}), TypeError);
});

test('production database TLS cannot be disabled through URL parameters', () => {
  const config = databaseOptions({NODE_ENV:'production', DATABASE_URL:'postgres://localhost/test?sslmode=no-verify&ssl=false'});
  assert.deepEqual(config.ssl, {rejectUnauthorized:true});
  assert.equal(new URL(config.connectionString).search, '');
  assert.equal(databaseOptions({NODE_ENV:'development'}).ssl, false);
});

test('API restricts CORS, hides errors, validates requests and limits repeated auth attempts', async () => {
  process.env.JWT_SECRET = randomBytes(32).toString('hex');
  const server = app.listen(0,'127.0.0.1');
  await new Promise(resolve => server.once('listening',resolve));
  const root = 'http://127.0.0.1:'+server.address().port;
  try {
    const allowed = await fetch(root+'/health',{headers:{Origin:process.env.CLIENT_URL || 'http://localhost:5173'}});
    assert.equal(allowed.headers.get('access-control-allow-origin'),process.env.CLIENT_URL || 'http://localhost:5173');
    assert.equal(allowed.headers.get('x-powered-by'),null);
    assert.equal(allowed.headers.get('x-content-type-options'),'nosniff');
    const denied = await fetch(root+'/health',{headers:{Origin:'https://untrusted.invalid'}});
    assert.equal(denied.headers.get('access-control-allow-origin'),null);
    const post = body => fetch(root+'/api/auth/register',{method:'POST',headers:{'Content-Type':'application/json'},body});
    const invalid = await post(JSON.stringify({fullName:'Test',email:'test@example.invalid',password:'a'.repeat(73)}));
    assert.equal(invalid.status,400);
    assert.ok((await invalid.json()).errors.length);
    const malformed = await post('{');
    assert.equal(malformed.status,400);
    assert.equal((await malformed.json()).stack,undefined);
    const oversized = await post(JSON.stringify({data:'a'.repeat(110000)}));
    assert.equal(oversized.status,413);
    let result;
    for(let i=0;i<31;i++) result=await post('{}');
    assert.equal(result.status,429);
  } finally { await new Promise(resolve => server.close(resolve)); }
});

test('error handler never returns internal error details', () => {
  let status, body;
  errorHandler(new Error('private diagnostic'), {}, {headersSent:false,status(n){status=n;return this;},json(v){body=v;}},()=>{});
  assert.equal(status,500);
  assert.deepEqual(body,{success:false,message:'Internal Server Error'});
});

test('PDF renderer enables sandbox defaults, disables scripts and network, and closes browser', async (t) => {
  const {default: puppeteer} = await import('puppeteer');
  const {generatePdfBuffer} = await import('../services/pdfRenderService.js');
  let closed = 0, blocked = false;
  const page = {
    async setJavaScriptEnabled(value) { assert.equal(value,false); },
    async setRequestInterception(value) { assert.equal(value,true); },
    on(event, callback) { assert.equal(event,'request'); callback({abort(){blocked=true;}}); },
    async setContent(html) { assert.match(html,/Content-Security-Policy/); assert.equal(blocked,true); },
    async pdf(options) { assert.equal(options.format,'A4'); return new Uint8Array([37,80,68,70]); },
  };
  t.mock.method(puppeteer,'launch',async options => {
    assert.equal(options.headless,true);
    assert.ok(!options.args?.some(arg => arg.includes('no-sandbox')));
    return {newPage:async()=>page,close:async()=>{closed++;}};
  });
  assert.equal((await generatePdfBuffer({},{})).toString(),'%PDF');
  assert.equal(closed,1);
  page.pdf = async () => { throw new Error('test'); };
  await assert.rejects(generatePdfBuffer({},{}),/Failed to render/);
  assert.equal(closed,2);
});
