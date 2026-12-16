const bds10 = require('./bds/bds10');
const bds17 = require('./bds/bds17');
const bds20 = require('./bds/bds20');
const bds30 = require('./bds/bds30');
const bds40 = require('./bds/bds40');
const bds44 = require('./bds/bds44');
const bds45 = require('./bds/bds45');
const bds50 = require('./bds/bds50');
const bds53 = require('./bds/bds53');
const bds60 = require('./bds/bds60');

module.exports = () => {
    return Object.assign({},
        bds10(), bds17(), bds20(), bds30(), bds40(),
        bds44(), bds45(), bds50(), bds53(), bds60());
};
