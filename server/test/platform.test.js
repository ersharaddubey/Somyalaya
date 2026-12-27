// Run with: TEST_MONGODB_URI=mongodb://127.0.0.1:27017/somyalaya_test npm test
// The database named in the URI is DROPPED. Never point this at real data.
const test = require('node:test');
const assert = require('node:assert');

const uri = process.env.TEST_MONGODB_URI;

test('platform hardening', { skip: !uri && 'set TEST_MONGODB_URI' }, async t => {
  assert.match(new URL(uri).pathname, /test/, 'database name must contain "test"');
  Object.assign(process.env, {
    VERCEL: '1', MONGODB_URI: uri, JWT_SECRET: 'test-secret', JWT_REFRESH_SECRET: 'test-refresh',
    UNSPLASH_ACCESS_KEY: 'test', CLOUDINARY_CLOUD_NAME: ''
  });
  const realFetch = global.fetch;
  let upstream = 0, down = false;
  global.fetch = async (url, opts) => {
    if (!String(url).startsWith('https://api.unsplash.com')) return realFetch(url, opts);
    upstream++;
    if (down) return new Response('rate limited', { status: 403 });
    return Response.json({ results: [{ id: 'u1', alt_description: 'room', urls: { regular: 'https://images.unsplash.com/a', small: 'https://images.unsplash.com/b' }, user: { name: 'P', links: { html: 'https://unsplash.com/@p' } } }] });
  };

  const mongoose = require('mongoose');
  const app = require('../app');
  await mongoose.connection.asPromise();
  await mongoose.connection.dropDatabase();
  const User = require('../models/shared/userModel');
  await User.init();
  const jwt = require('jsonwebtoken');
  const { clearMemory } = require('../services/imageSearch');
  const server = app.listen(0);
  const base = `http://127.0.0.1:${server.address().port}`;
  const tokenFor = async role => jwt.sign({ id: (await User.create({ name: role, email: `${role}@t.in`, password: 'Passw0rdX', role, myReferralCode: role }))._id }, 'test-secret');
  const admin = await tokenFor('admin'), customer = await tokenFor('customer'), designer = await tokenFor('designer');
  const call = (path, { method = 'GET', token, body, headers = {} } = {}) => realFetch(base + path, {
    method,
    headers: { ...headers, ...(token && { Authorization: `Bearer ${token}` }), ...(body && { 'Content-Type': 'application/json' }) },
    body: body && JSON.stringify(body)
  });

  try {
    await t.test('admin routes reject anonymous and non-admin users', async () => {
      const routes = [
        ['GET', '/api/contact'], ['DELETE', '/api/contact/x'], ['POST', '/api/blueprints'], ['DELETE', '/api/blueprints/x'],
        ['POST', '/api/materials/staging'], ['DELETE', '/api/materials/staging/x'], ['POST', '/api/category-content/upsert'],
        ['GET', '/api/admin/invoices'], ['POST', '/api/admin/invoices/create'], ['GET', '/api/admin/discover/all'],
        ['GET', '/api/admin/products'], ['POST', '/api/admin/products'], ['GET', '/api/admin/images']
      ];
      for (const [method, path] of routes) {
        assert.strictEqual((await call(path, { method })).status, 401, `${method} ${path}`);
        assert.strictEqual((await call(path, { method, token: customer })).status, 403, `${method} ${path}`);
      }
      assert.strictEqual((await call('/api/products', { method: 'POST' })).status, 404);
      assert.strictEqual((await call('/api/designer/wallet/work-complete', { method: 'POST' })).status, 401);
      assert.strictEqual((await call('/api/customer/wallet/register-referral', { method: 'POST', token: customer })).status, 404);
      assert.strictEqual((await call('/api/contact', { token: admin })).status, 200);
      assert.strictEqual((await call('/api/admin/products', { token: admin })).status, 200);
    });

    await t.test('wallet rejects a negative bill', async () => {
      const res = await call('/api/customer/wallet/checkout', { method: 'POST', token: customer, body: { totalBill: -500 } });
      assert.strictEqual(res.status, 400);
    });

    await t.test('replay check does not reject a doubly protected request', async () => {
      const headers = { 'x-request-nonce': 'n1', 'x-request-timestamp': String(Date.now()) };
      const first = await call('/api/designer/portfolio', { method: 'POST', token: designer, headers, body: {} });
      assert.notStrictEqual(first.status, 401);
      const replay = await call('/api/designer/portfolio', { method: 'POST', token: designer, headers, body: {} });
      assert.strictEqual(replay.status, 401);
    });

    await t.test('image search is cached, survives outages and merges own images', async () => {
      const search = () => call('/api/unsplash/search?query=indian%20living%20room%20interior&perPage=4');
      const res = await search();
      assert.strictEqual((await res.json()).results[0].id, 'u1');
      assert.match(res.headers.get('cache-control'), /s-maxage=3600/);
      await search();
      clearMemory();
      await search();
      assert.strictEqual(upstream, 1);
      await mongoose.model('ImageQueryCache').updateMany({}, { fetchedAt: new Date(0) });
      clearMemory(); down = true;
      assert.strictEqual((await (await search()).json()).results[0].id, 'u1');
      const added = await call('/api/admin/images', { method: 'POST', token: admin, body: { source: 'project', url: 'https://res.cloudinary.com/x/image/upload/p.jpg', license: 'own', queries: ['Living Room'], isIndian: true } });
      assert.strictEqual(added.status, 201);
      assert.strictEqual((await (await search()).json()).results[0].source, 'project');
      const failed = await call('/api/unsplash/search?query=nothing');
      assert.strictEqual(failed.status, 502);
      assert.strictEqual(failed.headers.get('cache-control'), 'no-store');
    });

    await t.test('pagination is opt-in and storefront filters and price sort work', async () => {
      const Product = require('../models/shared/productModel');
      for (const [i, price] of [300, 100, 200].entries()) {
        await Product.create({ name: `rug ${i}`, slug: `rug-${i}`, style: i ? 'Modern' : 'Classic', sizes: [{ size: 'S', price, stock: 1 }] });
      }
      assert.strictEqual((await (await call('/api/products')).json()).data.length, 3);
      const paged = await call('/api/products?limit=2&page=2&sort=price_asc');
      assert.strictEqual(paged.headers.get('x-total-count'), '3');
      assert.deepStrictEqual((await paged.json()).data.map(p => p.startingPrice), [300]);
      assert.strictEqual((await (await call('/api/products?style=Modern')).json()).data.length, 2);
      assert.strictEqual((await call('/api/products?search=(')).status, 200);
      assert.deepStrictEqual((await (await call('/api/products/facets')).json()).data.style, ['Classic', 'Modern']);
      const designers = await call('/api/public/designers?limit=1');
      assert.strictEqual(designers.headers.get('x-total-pages'), '1');
      assert.strictEqual((await designers.json()).length, 1);
    });

    await t.test('verification, inquiry, review, analytics, city and privacy', async () => {
      const d = await User.findOne({ role: 'designer' });
      await User.updateOne({ _id: d._id }, { city: 'Gurgaon', phone: '9999999999' });
      const id = String(d._id), g = `/api/growth/designers/${id}`;
      const pub = await (await call(`/api/public/designers/${id}`)).json();
      assert.ok(!pub.email && !pub.phone);
      assert.strictEqual((await call(`/api/growth/admin/designers/${id}/verify`, { method: 'PATCH', token: customer, body: { verified: true } })).status, 403);
      assert.strictEqual((await call(`/api/growth/admin/designers/${id}/verify`, { method: 'PATCH', token: admin, body: { verified: true } })).status, 200);
      const city = await (await call('/api/growth/cities/gurugram')).json();
      assert.strictEqual(city[0].isVerified, true);
      assert.strictEqual((await call(`${g}/view`, { method: 'POST' })).status, 204);
      assert.strictEqual((await call(`${g}/inquiry`, { method: 'POST', body: { name: 'A', phone: '9876543210', message: 'Kitchen' } })).status, 201);
      assert.strictEqual((await (await call('/api/designer/leads', { token: designer })).json())[0].message, 'Kitchen');
      const review = { method: 'POST', token: customer, body: { rating: 4, text: 'Very good work done' } };
      assert.strictEqual((await call(`${g}/reviews`, review)).status, 403);
      const Project = require('../models/shared/projectModel');
      await Project.collection.insertOne({ designer: (await User.findOne({ role: 'designer' }))._id, customer: (await User.findOne({ role: 'customer' }))._id, status: 'completed' });
      assert.strictEqual((await call(`${g}/reviews`, review)).status, 201);
      assert.strictEqual((await (await call(`${g}/reviews`)).json()).count, 0);
      const [pending] = await (await call('/api/growth/admin/reviews', { token: admin })).json();
      await call(`/api/growth/admin/reviews/${pending._id}`, { method: 'PATCH', token: admin, body: { status: 'approved' } });
      const stats = await (await call('/api/growth/analytics', { token: designer })).json();
      assert.deepStrictEqual([stats.views, stats.inquiries, stats.rating], [1, 1, 4]);
      assert.strictEqual((await call('/api/upload/delete/x', { method: 'DELETE', token: customer })).status, 403);
    });

    await t.test('only Indian images are harvested, served first and searchable', async () => {
      const { isIndianText } = require('../utils/indian');
      assert.ok(isIndianText('A haveli in Jaipur') && !isIndianText('A home in Indiana') && !isIndianText('American Indian art'));
      const stub = global.fetch;
      const photo = (id, alt_description) => ({ id, alt_description, urls: { regular: `https://images.unsplash.com/${id}`, small: `https://images.unsplash.com/${id}s` }, user: { name: 'P', links: { html: 'https://unsplash.com/@p' } } });
      global.fetch = async (url, opts) => String(url).startsWith('https://api.unsplash.com')
        ? Response.json({ results: [photo('a1', 'Modern loft in Berlin'), photo('a2', 'Bedroom in Mumbai')] })
        : stub(url, opts);
      const { harvest } = require('../services/imageSearch');
      assert.strictEqual(await harvest([{ query: 'Indian bedroom', category: 'bedroom' }]), 1);
      clearMemory();
      const res = await (await call('/api/unsplash/search?query=indian%20bedroom%20luxury%20interior&perPage=1')).json();
      assert.strictEqual(res.results[0].id, 'a2');
      const found = await (await call('/api/admin/images?q=mumbai&indian=true', { token: admin })).json();
      assert.strictEqual(found.data.length, 1);
      assert.ok((await (await call('/api/admin/images/stats', { token: admin })).json()).cache.miss >= 1);
      global.fetch = stub;
    });

    await t.test('refresh token is hashed, anonymous bodies are limited, projects hide contacts', async () => {
      const made = await (await call('/api/auth/register', { method: 'POST', body: { name: 'R', email: 'r@t.in', password: 'Passw0rdX' } })).json();
      const stored = await User.findById(made._id).select('+refreshToken');
      assert.notStrictEqual(stored.refreshToken, made.refreshToken);
      assert.strictEqual((await call('/api/auth/refresh', { method: 'POST', body: { refreshToken: made.refreshToken } })).status, 200);
      assert.strictEqual((await call('/api/contact', { method: 'POST', body: { x: 'a'.repeat(2e6) } })).status, 413);
      await User.updateOne({ role: 'designer' }, { $push: { portfolio: { title: 'T', slug: 't-1' } } });
      assert.ok((await (await call('/api/public/projects')).json()).some(p => p.slug === 't-1'));
      const project = await (await call('/api/public/projects/t-1')).json();
      assert.ok(project.designer.name && !project.designer.email && !project.designer.phone);
    });

    await t.test('public GETs are cacheable only when anonymous', async () => {
      assert.match((await call('/api/materials/staging')).headers.get('cache-control'), /s-maxage=60/);
      assert.strictEqual((await call('/api/materials/staging', { token: admin })).headers.get('cache-control'), 'private, no-store');
    });

    await t.test('referral bonus is paid once, on the first payment; old passwords are upgraded', async () => {
      const referrer = await User.create({ name: 'ref', email: 'ref@t.in', password: 'Passw0rdX', myReferralCode: 'REFCODE1' });
      const made = await (await call('/api/auth/register', { method: 'POST', body: { name: 'N', email: 'n@t.in', password: 'Passw0rdX', referralCode: 'REFCODE1' } })).json();
      const Wallet = require('../models/customer/Wallet/walletModel');
      const balance = async () => (await Wallet.findOne({ user: referrer._id }))?.balance || 0;
      assert.strictEqual(await balance(), 0);
      const Invoice = require('../models/customer/invoiceModel');
      for (const n of [1, 2]) await Invoice.create({ designer: referrer._id, customer: made._id, project: referrer._id, projectName: 'P', invoiceNumber: `R${n}`, amount: 10, status: 'paid' });
      assert.strictEqual(await balance(), 100);
      await User.collection.updateOne({ email: 'ref@t.in' }, { $set: { password: require('bcryptjs').hashSync('Passw0rdX', 10) } });
      const login = () => call('/api/auth/login', { method: 'POST', body: { email: 'ref@t.in', password: 'Passw0rdX' } });
      assert.strictEqual((await login()).status, 200);
      assert.match((await User.findById(referrer._id)).password, /^\$argon2id\$/);
      assert.strictEqual((await login()).status, 200);
    });


    await t.test('a payment is marked paid only by its own order', async () => {
      process.env.RAZORPAY_KEY_SECRET = 'rzp-test';
      const Payment = require('../models/shared/paymentModel');
      const owner = (await User.findOne({ email: 'customer@t.in' }))._id;
      const small = await Payment.create({ customer: owner, amount: 1, razorpayOrderId: 'order_small' });
      const big = await Payment.create({ customer: owner, amount: 50000, razorpayOrderId: 'order_big' });
      const sign = require('crypto').createHmac('sha256', 'rzp-test').update('order_small|pay_1').digest('hex');
      const verify = id => call('/api/customer/payments/verify', { method: 'POST', token: customer, body: { razorpay_order_id: 'order_small', razorpay_payment_id: 'pay_1', razorpay_signature: sign, paymentId: String(id) } });
      assert.strictEqual((await verify(big._id)).status, 400);
      assert.strictEqual((await Payment.findById(big._id)).status, 'pending');
      assert.strictEqual((await verify(small._id)).status, 200);
    });
  } finally {
    global.fetch = realFetch;
    server.close();
    await mongoose.disconnect();
  }
});
