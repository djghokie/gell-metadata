const assert = require('assert');

const { describe } = require('gell-domain/event/compiler');

exports.__metadata = {
    name: 'gell.metadata.action',
    description: 'returns a registered action by name',
    triggers: {
        effect: {
            params: { name: 'string' }
        },
        api: {
            params: { name: 'string' }
        }
    }
}

exports.effect = async function({ params={}, deps }) {
    const { logger, events } = deps.resolve('logger', 'events');

    logger.info('executing effect (name="gell.metadata.action")');

    const { name } = params;

    assert(name, 'name is required');

    const module = events.get(name);

    if (!module) return;

    return module.__metadata;
}

/**
 * NOTE: gell-http's api wrapper crashes on an empty result, so a missing ACTION is reported as a 404 instead
 */
exports.api = async function({ params={}, deps }) {
    const action$ = await exports.effect({ params, deps });

    if (!action$) throw Object.assign(new Error(`action not found (name=${params.name})`), { status: 404 });

    return describe(action$);
}
