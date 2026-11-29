const assert = require('assert');

const { setup } = require('../../fixtures');

const jobSnapshot = require('../../../job/snapshot/job');

describe('gell.metadata.job', function() {
    beforeEach(function() {
        setup(this.deps);
    })

    async function lookupJob(name) {
        return jobSnapshot.api({ params: { name }, deps: this.deps });
    }

    it('returns job by name', async function() {
        const job$ = await lookupJob.call(this, 'unittest.report');

        assert.deepStrictEqual(job$, {
            name: 'unittest.report',
            description: 'reports fixture items',
            dependencies: [],
            provides: [],
        });
    })

    it('reports unknown job as 404', async function() {
        await assert.rejects(lookupJob.call(this, 'unittest.missing'), { status: 404 });
    })
})
