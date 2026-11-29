const assert = require('assert');

const { setup } = require('../../fixtures');

const snapshotSnapshot = require('../../../event/snapshot/snapshot');

describe('gell.metadata.snapshot', function() {
    beforeEach(function() {
        setup(this.deps);
    })

    async function lookupSnapshot(name) {
        return snapshotSnapshot.api({ params: { name }, deps: this.deps });
    }

    it('returns snapshot metadata by name', async function() {
        const snapshot$ = await lookupSnapshot.call(this, 'unittest.note');

        assert.strictEqual(snapshot$.name, 'unittest.note');
        assert.strictEqual(snapshot$.description, 'returns a NOTE by id');
        assert.deepStrictEqual(snapshot$.triggers.api, { params: { id: { name: 'id', type: 'uuid' } } });
    })

    it('reports an action name as 404', async function() {
        await assert.rejects(lookupSnapshot.call(this, 'unittest.note.create'), { status: 404 });
    })

    it('reports unknown snapshot as 404', async function() {
        await assert.rejects(lookupSnapshot.call(this, 'unittest.missing'), { status: 404 });
    })
})
