const { describe } = require('gell-domain/event/compiler');

exports.__metadata = {
    name: 'gell.metadata.snapshots',
    description: 'returns all registered snapshots',
    triggers: {
        effect: {
            params: {}
        },
        api: {
            params: {}
        }
    }
}

function listSnapshots(deps) {
    const { snapshots } = deps.resolve('snapshots');

    return Array.from(snapshots.names())
        .map(name => snapshots.get(name).__metadata)
        .sort((a, b) => a.name.localeCompare(b.name))
        ;
}

exports.effect = async function({ params={}, deps }) {
    const { logger } = deps.resolve('logger');

    logger.info('executing effect (name="gell.metadata.snapshots")');

    return listSnapshots(deps);
}

exports.api = async function({ params={}, deps }) {
    const { logger } = deps.resolve('logger');

    logger.info('executing api (name="gell.metadata.snapshots")');

    return listSnapshots(deps).map(describe);
}
