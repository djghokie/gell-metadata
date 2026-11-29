const assert = require('assert');

const { Types, note, tenant, setup } = require('../../fixtures');

const typesSnapshot = require('../../../type/snapshot/types');

describe('gell.metadata.types', function() {
    beforeEach(function() {
        setup(this.deps);
    })

    it('returns registered domain TYPEs', async function() {
        const types$ = await typesSnapshot.api({ params: {}, deps: this.deps });

        const names = types$.map(type$ => type$.name);

        assert(names.includes(note.TYPE), `missing ${note.TYPE}`);
        assert(names.includes(tenant.TYPE), `missing ${tenant.TYPE}`);
    })

    it('returns the namespace each TYPE is registered with', async function() {
        const types_ = new Types();

        types_.register(note.TYPE, note.model, 'TENANT');
        types_.register(tenant.TYPE, tenant.model);

        const types$ = await typesSnapshot.api({ params: {}, deps: this.deps.branch({ types: types_ }) });

        assert.deepStrictEqual(types$.find(type$ => type$.name === note.TYPE).namespace, 'TENANT');
        assert.deepStrictEqual(types$.find(type$ => type$.name === tenant.TYPE).namespace, undefined);
    })

    it('excludes events and snapshots', async function() {
        const types$ = await typesSnapshot.api({ params: {}, deps: this.deps });

        const names = types$.map(type$ => type$.name);

        assert(!names.includes('unittest.note.create'));
        assert(!names.includes('unittest.notes.all'));
    })

    it('sorts by name', async function() {
        const types$ = await typesSnapshot.api({ params: {}, deps: this.deps });

        const names = types$.map(type$ => type$.name);

        assert.deepStrictEqual(names, [...names].sort());
    })
})
