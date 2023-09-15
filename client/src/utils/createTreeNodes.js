export const createTreeNodes = (data, parent_id) => {
    if (data == null) {
        return;
    }

    let parentGroup = data.filter(element => element.parent_id === parent_id);
    let result = [];
    for (let element of parentGroup) {
        result.push({
            title: element.name,
            key: element.id,
            children: createTreeNodes(data, element.id),
        });
    }
    return result;
};
