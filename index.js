const { error } = require('console');
const { create } = require('domain');
const fs = require('fs');
const http = require('http');
const path = require('path');
const { json } = require('stream/consumers');
const url = require('url');
const replaceTemplate = require('./modules/replaceTemplate');
const slugify = require('slugify');

//Files//
/////////////////////////////////////////////////////////////////////////////////////////////////
// Blocking, syncoronouns way
// const textIn = fs.readFileSync('./txt/input.txt', 'utf-8');

// console.log(textIn);

// const textOut = `This is what we know about the avocado ${textIn}.\nCreated on ${Date.now()}`;

// fs.writeFileSync('./txt/output.txt',textOut)

// console.log('File written!');

//Non-blocking, asynchronous way//
// fs.readFile('./txt/start.txt','utf-8',(err,data1)=>{
//     if (err) return console.log('Error the file is not exist ')

//     fs.readFile(`./txt/${data1}.txt`,'utf-8',(err,data2)=>{
//         console.log(data2)
//         fs.readFile('./txt/append.txt','utf-8',(err,data3)=>{
//             console.log(data3);
//             fs.writeFile(`.txt/final.txt,${data2}\n ${data3}`,'utf-8',err =>{
//                 console.log('Your file has been writen yay yay')
//             });
//         });
//     });
// });
// console.log('well read file ');

//server//
//////////////////////////////////////////////////////////////////////////////////////////////////////////

const tempOverview = fs.readFileSync(
  `${__dirname}/templates/templet_overview.html`,
  'utf-8'
);
const tempCard = fs.readFileSync(
  `${__dirname}/templates/templet_cart.html`,
  'utf-8'
);
const tempPorduct = fs.readFileSync(
  `${__dirname}/templates/templet_product.html`,
  'utf-8'
);

const data = fs.readFileSync(`${__dirname}/dev-data/data.json`, 'utf-8');
const dataObj = JSON.parse(data);
const slugs = dataObj.map((el) => slugify(el.productName, { lower: true }));
console.log(slugs);

const server = http.createServer((req, res) => {
  const { query, pathname } = url.parse(req.url, true);
  const pathName = pathname;

  //Overview page
  if (pathName === '/' || pathName === '/overview') {
    res.writeHead(200, { 'content-type': 'text/html' });

    const cardHtml = dataObj
      .map((el) => replaceTemplate(tempCard, el))
      .join('');
    const output = tempOverview.replace('{%PRODUCT_CARDS%}', cardHtml);
    res.end(output);
  }
  //Porduct page
  else if (pathName === '/product') {
    res.writeHead(200, { 'content-type': 'text/html' });
    const product = dataObj[query.id];
    const output = replaceTemplate(tempPorduct, product);
    res.end(output);
  }
  //API page
  else if (pathName === '/api') {
    fs.readFile(`${__dirname}/dev-data/data.json`, (err, data) => {
      const productData = JSON.parse(data);
      res.writeHead(200, { 'content-type': 'application/json' });

      res.end(data);
    });
  }
  //Not found
  else {
    res.writeHead(404, {
      'content-type': 'text/html',
      'my-own-header': 'hello-world',
    });

    res.end('<h1>Page not found!<h1>');
  }
});

server.listen(8000, '127.0.0.1', () => {
  console.log('the server is ON');
});
