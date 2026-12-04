const { describe } = require('gell-domain/event/compiler');

exports.__metadata = {
    name: 'gell.metadata.actions',
    description: 'returns all registered actions',
    triggers: {
        effect: {
            params: {}
        },
        api: {
            params: {}
        }
    }
}

function listActions(deps) {
    const { events } = deps.resolve('events');

    return Array.from(events.names())
        .map(name => events.get(name).__metadata)
        .sort((a, b) => a.name.localeCompare(b.name))
        ;
}

exports.effect = async function({ params={}, deps }) {
    const { logger } = deps.resolve('logger');

    logger.info('executing effect (name="gell.metadata.actions")');

    return listActions(deps);
}

exports.api = async function({ params={}, deps }) {
    const { logger } = deps.resolve('logger');

    logger.info('executing api (name="gell.metadata.actions")');

    return listActions(deps).map(describe);
}
