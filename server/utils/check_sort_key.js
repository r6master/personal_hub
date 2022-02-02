const sortKeys = 
{
    content : ['type', 'title', 'time_created', 'first_name'],
    resource : ['type', 'title', 'time_created', 'first_name'],
    guide : ['type', 'title', 'time_created', 'first_name'],
}

function checkSortKey(type, key) {
    let result = false;

    let sortKey = sortKeys[type];

    if (sortKey.indexOf(key) > 0) {
        result = true;
    }

    return result;
}

module.exports = {
    checkSortKey
}
