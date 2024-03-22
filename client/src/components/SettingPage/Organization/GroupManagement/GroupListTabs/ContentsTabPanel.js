import React from 'react';
import styles from '../../../Style/GroupManagement.module.css';
import SearchBox from '../../../../Common/ETC/SearchBox';
import { useSelector } from 'react-redux';
import ContentIcon from '../../../../Common/Icon/ContentIcon';
import { formatDiskSize } from '../../../../../utils/numberFormatter';
import { getLocalTime } from '../../../../../utils/getLocalTime';
import BaseSelectBox from '../../../../Common/SelectBox/BaseFrameV2';

function ContentsTabPanel(props) {

    const CONTENT_TYPE = [
        { type: 'pdf', name: 'PDF' },
        { type: 'model', name: '3D' },
        { type: 'image', name: 'Image' },
        { type: 'video', name: 'Video' },
        { type: 'bundle', name: 'Bundle' },
        { type: 'note', name: 'Note' },
    ];

    const groupContents = useSelector(state => state.groups.selected_group_asset_data);

    const [contentList, setContentList] = React.useState([]);
    const [searchParam, setSearchParam] = React.useState({
        keyword: '',
        type: null,
    });

    React.useEffect(() => {
        setContentList(groupContents);
    }, [groupContents]);

    const handleChangeKeyword = keyword => {
        setSearchParam({
            ...searchParam,
            keyword,
        });
    };

    const handleChangeTypeOption = selectedOption => {
        // All을 선택했을 때
        if (!selectedOption.type) {
            setContentList(groupContents);
            setSearchParam({
                ...searchParam,
                type: null,
            });
            return;
        }

        setSearchParam({
            ...searchParam,
            type: selectedOption.type,
        });

        const filteredContentList = contentList.filter(content => {
            return content.type === selectedOption.type;
        });

        setContentList(filteredContentList);
    };

    const handleSearchContent = keyword => {
        if (!groupContents) return;
        if (keyword === '' || keyword === null) {
            return setContentList(groupContents);
        }

        let searchedContentList = [];

        groupContents.forEach(content => {
            const { title } = content;
            if (title.toLowerCase().includes(keyword)) {
                searchedContentList.push(content);
            }
        });

        setContentList(searchedContentList);
    };

    const renderContentItem = contentInfoArray => {
        if (!contentInfoArray.length || contentInfoArray.length === 0) return null;
        const contentItem = contentInfoArray.map(contentInfo => {
            let size;
            if(contentInfo.size) {
                size = formatDiskSize(contentInfo.size, 1);
            } else {
                size = 'N/A';
            }
             
            return (
                <div key={contentInfo.id} className={`${styles.ContentItem} Body1`}>
                    <div className={`${styles.col1} ${styles.ContentName}`}>
                        <ContentIcon type={contentInfo.type} size={32} />
                        <span className={styles.TextEllipsis}>{contentInfo.title}</span>
                    </div>
                    <div className={styles.col2}>
                        <span>{size}</span>
                    </div>
                    <div className={styles.col3}>
                        <span>{contentInfo.first_name+' '+contentInfo.last_name}</span>
                    </div>
                    <div className={styles.col4}>
                        <span>{getLocalTime(contentInfo.time_created).daysAgo}</span>
                    </div>
                </div>
            );
        });
        return contentItem;
    };

    return (
        <div className={styles.ContentsTabPanel}>
            <div className={styles.ContentListHeader}>
                <div className={styles.ContentSearch}>
                    <SearchBox
                        width="15.54rem"
                        height="2.5rem"
                        isDetailSearchOption={false}
                        isDetailSearchWindow={false}
                        searchType={'Content'}
                        onKeyPress={handleSearchContent}
                        onSearchList={null}
                        searchList={[]}
                        keyword={searchParam.keyword}
                        onChangeKeyword={handleChangeKeyword}
                        detailSearchComponent={null}
                        onDetailSearchCancel={null}
                        onDetailSearchClick={null}
                    />
                    <span className="SmallTitle">{`${
                        groupContents.length ? groupContents.length : 0
                    } Contents`}</span>
                </div>
                <div>
                    <BaseSelectBox
                        title="Type"
                        item={CONTENT_TYPE}
                        onChange={handleChangeTypeOption}
                        // isRefresh={isRefresh}
                    />
                </div>
            </div>

            <div className={styles.TabPanelList}>
                <div className={`${styles.ContentItem} Body_14pt`}>
                    <div className={styles.col1}>
                        <span>Name</span>
                    </div>
                    <div className={styles.col2}>
                        <span>Size</span>
                    </div>
                    <div className={styles.col3}>
                        <span>Owner</span>
                    </div>
                    <div className={styles.col4}>
                        <span>Uploaded at</span>
                    </div>
                </div>
                {renderContentItem(contentList)}
            </div>
        </div>
    );
}

export default ContentsTabPanel;
