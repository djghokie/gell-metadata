const assert = require('assert');
const _ = require('lodash');

const { describeDefinition } = require('../describe');

exports.__metadata = {
    name: 'gell.registry.describe',
    description: 'describe a single entry in a registry',
    triggers: {
        effect: {
            params: { name: 'string' }
        },
        api: {
            params: { name: 'string' }
        }
    }
}

function doDescribe(registry_, name, describe) {
    assert(registry_, 'registry_ is required');
    assert(name, 'name is required');

    return describe(registry_.get(name));
}

exports.effect = async function({ params={}, context={}, deps }) {
    const { logger } = deps.resolve('logger');

    const { name } = params;

    logger.info(`executing effect (name="gell.registry.describe"; entry=${name})`);

    const { registry_, describe=describeDefinition } = context;

    return doDescribe(registry_, name, describe);
}

exports.api = async function({ params={}, deps }) {
    const { logger } = deps.resolve('logger');

    logger.info('executing api (name="gell.registry.describe")');

    throw new Error('NYI');
}
