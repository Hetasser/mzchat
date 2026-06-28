var express = require('express');
var router = express.Router();
var db = require('../lib/database');

/* GET home page. */
router.get('/', function (req, res, next) {
   // console.log('error router', req);
    res.render('error', res);    
});

module.exports = router;
