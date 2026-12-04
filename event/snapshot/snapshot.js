const assert = require('assert');

const { describe } = require('gell-domain/event/compiler');

exports.__metadata = {
    name: 'gell.metadata.snapshot',
    description: 'returns a registered snapshot by name',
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
    const { logger, snapshots } = deps.resolve('logger', 'snapshots');

    logger.info('executing effect (name="gell.metadata.snapshot")');

    const { name } = params;

    assert(name, 'name is required');

    const module = snapshots.get(name);

    if (!module) return;

    return module.__metadata;
}

/**
 * NOTE: gell-http's api wrapper crashes on an empty result, so a missing SNAPSHOT is reported as a 404 instead
 */
exports.api = async function({ params={}, deps }) {
    const snapshot$ = await exports.effect({ params, deps });

    if (!snapshot$) throw Object.assign(new Error(`snapshot not found (name=${params.name})`), { status: 404 });

    return describe(snapshot$);
}
