const assert = require('assert');

const { note, setup } = require('../../fixtures');

const actionsSnapshot = require('../../../event/snapshot/actions');

describe('gell.metadata.actions', function() {
    beforeEach(function() {
        setup(this.deps);
    })

    it('returns registered actions with metadata', async function() {
        const actions$ = await actionsSnapshot.api({ params: {}, deps: this.deps });

        const create$ = actions$.find(action$ => action$.name === 'unittest.note.create');

        assert(create$, 'missing unittest.note.create');
        assert.strictEqual(create$.description, 'creates a NOTE');
        assert.deepStrictEqual(create$.triggers.action.params, { title: { name: 'title', type: 'string' } });
    })

    it('excludes types and snapshots', async function() {
        const actions$ = await actionsSnapshot.api({ params: {}, deps: this.deps });

        const names = actions$.map(action$ => action$.name);

        assert(!names.includes(note.TYPE));
        assert(!names.includes('unittest.notes.all'));
    })

    it('sorts by name', async function() {
        const actions$ = await actionsSnapshot.api({ params: {}, deps: this.deps });

        const names = actions$.map(action$ => action$.name);

        assert.deepStrictEqual(names, [...names].sort());
    })
})
