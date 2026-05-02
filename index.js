const http  = require('http');
const fs    = require('fs');
const url   = require('url');
const dotenv = require('dotenv');
dotenv.config({ path: './config.env' });


const replaceTemplate = require('./modules/replaceTemplate');


const app = require('./app');


const tempOverview = fs.readFileSync(`${__dirname}/templates/template-overview.html`, 'utf-8');
const tempCard     = fs.readFileSync(`${__dirname}/templates/template-card.html`,     'utf-8');
const tempItem     = fs.readFileSync(`${__dirname}/templates/template-item.html`,     'utf-8');
const rawData      = fs.readFileSync(`${__dirname}/data/products.json`,               'utf-8');


const productsData = JSON.parse(rawData);


const server = http.createServer((req, res) => {
  
  const parsedUrl = url.parse(req.url, true);
  const pathname  = parsedUrl.pathname;
  const query     = parsedUrl.query;

  
  if (pathname === '/overview' || pathname === '/') {
    
    const fresh = JSON.parse(fs.readFileSync(`${__dirname}/data/products.json`, 'utf-8'));

    const cardsHtml = fresh.map(product => replaceTemplate(tempCard, product)).join('');
    const output    = tempOverview.replace('{%PRODUCT_CARDS%}', cardsHtml);

    res.writeHead(200, { 'Content-Type': 'text/html' });
    return res.end(output);
  }

  if (pathname === '/item') {
    const fresh   = JSON.parse(fs.readFileSync(`${__dirname}/data/products.json`, 'utf-8'));
    const id      = parseInt(query.id);
    const product = fresh.find(p => p.id === id);

    if (!product) {
      res.writeHead(404, { 'Content-Type': 'text/html' });
      return res.end('<h1 style="font-family:sans-serif;padding:40px;color:red">404 - Product Not Found</h1>');
    }

    const output = replaceTemplate(tempItem, product);
    res.writeHead(200, { 'Content-Type': 'text/html' });
    return res.end(output);
  }

  if (pathname === '/api') {
    const fresh = fs.readFileSync(`${__dirname}/data/products.json`, 'utf-8');
    res.writeHead(200, { 'Content-Type': 'application/json' });
    return res.end(fresh);
  }

  app(req, res);
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, '127.0.0.1', () => {
  console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);

  console.log(`  Overview : http://127.0.0.1:${PORT}/overview`);
  console.log(`  Item     : http://127.0.0.1:${PORT}/item?id=1`);
  console.log(`  API JSON : http://127.0.0.1:${PORT}/api`);
  console.log(`  REST API : http://127.0.0.1:${PORT}/api/v1/products`);
});
