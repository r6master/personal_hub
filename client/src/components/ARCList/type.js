export const CONTENT_TYPE = privacy_level => {
    return [
        { type: 'null', name: 'All' },
        { type: privacy_level.public, name: 'PUBLIC' },
        { type: privacy_level.company, name: 'COMPANY' },
        { type: privacy_level.group, name: 'GROUP' },
        { type: privacy_level.private, name: 'PRIVATE' },
    ];
};
