# Quran Foundation Wrapper API 
Quran Foundation's API end point don't work the Client side, hence they need proper backend proxy to access API. 

### Setup 
Create a ```.env``` file and add the following contents
QF_CLIENT_ID=as
QF_CLIENT_SECRET=asfd
QF_ENV=production

Run ```npm i``` or ```npm install```

Then, ```node index.js```

If everything works correctly, The API will be running at ```PORT 3000``` 

### How to Use 
1. Use ```/getToken``` to get access token and then manually use access token and client id to access data from their API 

2. Better Approach - Use ```/api/<Quran-Foundation-Endpoint-Goes-Here>``` Replace the <> with the actual endpoint of the Quran Foundation API's Endpoints