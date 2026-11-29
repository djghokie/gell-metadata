const State = require('gell-state').default;

const { compile } = require('gell-domain/type/compiler');

const createNote = require('./modules/action/create');
const noteSnapshot = require('./modules/snapshot/note');
const notesSnapshot = require('./modules/snapshot/notes');

/**
 * Fixtures for the metadata snapshots: what an application defines in its dependency container
 *
 * NOTE: Types and Registry stand in for gell-discover's (not published): they expose only what the snapshots read
 *  - Types: TYPE models by name (names, snapshotAttribute) and the namespace each is registered with (namespacedTypes)
 *  - Registry: the event metadata by name (snapshotAttribute), and the modules registered as actions (__events) and
 *    snapshots (__snapshots)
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

class Registry extends State {

    __events = {};

    __snapshots = {};

    register(module) {
        const { __metadata } = module;
        const { name } = __metadata;

        this.set(name, __metadata);

        if (module.action) this.__events[name] = module;
        if (module.api) this.__snapshots[name] = module;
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
 * Defines the application's dependencies the snapshots read: types, registry, TYPES (the standard param types) and jobs
 */
function setup(deps) {
    const types = new Types();
    types.register(note.TYPE, note.model, 'TENANT');
    types.register(tenant.TYPE, tenant.model);

    const registry = new Registry();
    [createNote, noteSnapshot, notesSnapshot].forEach(module => registry.register(module));

    deps.define('types', types);
    deps.define('registry', registry);
    deps.define('TYPES', compile());
    deps.define('jobs', jobs);
}

module.exports = {
    Types,
    Registry,
    note,
    tenant,
    jobs,
    setup,
};
