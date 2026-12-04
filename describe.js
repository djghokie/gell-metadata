const _ = require('lodash');

function normalizeParameters(params) {
    if (!params) return [];

    return Object.keys(params).map(name => {
        const spec = params[name];
        const { type, optional=false } = _.isString(spec) ? { type: spec } : (spec || {});

        return { name, type, optional: Boolean(optional) };
    });
}

function describeDefinition(def) {
    if (!def) return;

    const { name, description, parameters } = def;

    return { name, description, parameters: normalizeParameters(parameters) };
}

function describeEvent({ __metadata }) {
    const { name, description, triggers={} } = __metadata;

    const described = _.mapValues(_.cloneDeep(triggers), spec => ({
        ...spec,
        params: normalizeParameters(spec.params),
        context: normalizeParameters(spec.context),
    }));

    return { name, description, triggers: described };
}

function attributeNames({ attributes }) {
    if (_.isArray(attributes)) return attributes.map(a => a.name);

    return Object.keys(attributes || {});
}

function describeType({ TYPE, model }) {
    return { name: model.name, type: TYPE, attributes: attributeNames(model) };
}

module.exports = {
    normalizeParameters,
    describeDefinition,
    describeEvent,
    describeType,
}
