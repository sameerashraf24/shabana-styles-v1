import http from 'http';
const server = http.createServer((req, res) => {
    res.end('alive');
});
server.listen(5001, '0.0.0.0', () => {
    console.log('Test server on 5001');
});
