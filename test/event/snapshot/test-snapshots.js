const assert = require('assert');

const { note, setup } = require('../../fixtures');

const snapshotsSnapshot = require('../../../event/snapshot/snapshots');

describe('gell.metadata.snapshots', function() {
    beforeEach(function() {
        setup(this.deps);
    })

    it('returns registered snapshots with metadata', async function() {
        const snapshots$ = await snapshotsSnapshot.api({ params: {}, deps: this.deps });

        const note$ = snapshots$.find(snapshot$ => snapshot$.name === 'unittest.note');

        assert(note$, 'missing unittest.note');
        assert.strictEqual(note$.description, 'returns a NOTE by id');
        assert.deepStrictEqual(note$.triggers.api.params, { id: { name: 'id', type: 'uuid' } });
    })

    it('excludes types and actions', async function() {
        const snapshots$ = await snapshotsSnapshot.api({ params: {}, deps: this.deps });

        const names = snapshots$.map(snapshot$ => snapshot$.name);

        assert(!names.includes(note.TYPE));
        assert(!names.includes('unittest.note.create'));
    })

    it('sorts by name', async function() {
        const snapshots$ = await snapshotsSnapshot.api({ params: {}, deps: this.deps });

        const names = snapshots$.map(snapshot$ => snapshot$.name);

        assert.deepStrictEqual(names, [...names].sort());
    })
})
