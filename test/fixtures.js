const State = require('gell-state').default;

const { compile } = require('gell-domain/type/compiler');
const { Registry } = require('gell-registry');

const createNote = require('./modules/action/create');
const noteSnapshot = require('./modules/snapshot/note');
const notesSnapshot = require('./modules/snapshot/notes');

/**
 * Fixtures for the metadata snapshots: what an application defines in its dependency container
 *
 * NOTE: Types stands in for gell-discover's (not published): it exposes only what the snapshots read
 *  - Types: TYPE models by name (names, snapshotAttribute) and the namespace each is registered with (namespacedTypes)
 */
class Types extends State {

    namespacedTypes = {};

    register(name, model, namespace) {
        this.set(name, model);

        if (namespace) this.namespacedTypes[name] = namespace;
    }

    names() {
        return this._internal.keys();
    }

}

// NOTE: like gell-session's base model, BASE has no name: it is named by its class
class Base {}

const BASE = {
    class: Base,
    attributes: {
        id: { type: 'uuid', derive: () => 'id' },
        type: 'string',
        userName: { type: 'string', deprecated: true, description: 'deprecated in favor of user projection' },
    },
};

const NOTE = 'UNITTEST#NOTE';

const note = {
    TYPE: NOTE,
    model: {
        name: NOTE,
        extends: [BASE],
        attributes: {
            type: { type: 'string', default: NOTE },
            title: 'string',
            status: { type: 'string', default: 'DRAFT' },
        },
    },
};

const tenant = {
    TYPE: 'UNITTEST#TENANT',
    model: { name: 'UNITTEST#TENANT', attributes: { name: 'string' } },
};

const jobs = {
    'unittest.report': {
        __metadata: {
            name: 'unittest.report',
            description: 'reports fixture items',
        },
        run: async () => ({}),
    },
};

/**
 * Defines the application's dependencies the snapshots read: types, events, snapshots, TYPES (the standard param types) and jobs
 */
function setup(deps) {
    const types = new Types();
    types.register(note.TYPE, note.model, 'TENANT');
    types.register(tenant.TYPE, tenant.model);

    const events = new Registry(m => m.__metadata.name);
    events.register(createNote);

    const snapshots = new Registry(m => m.__metadata.name);
    [noteSnapshot, notesSnapshot].forEach(module => snapshots.register(module));

    deps.define('types', types);
    deps.define('events', events);
    deps.define('snapshots', snapshots);
    deps.define('TYPES', compile());
    deps.define('jobs', jobs);
}

module.exports = {
    Types,
    note,
    tenant,
    jobs,
    setup,
};
