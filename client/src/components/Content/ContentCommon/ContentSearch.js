import React, { useState, useRef, useEffect, useCallback } from 'react';
import BaseSelectBox from '../../Common/SelectBox/BaseFrameV2';
import SearchIcon from '../../Common/Icon/Search';
import TableViewOptionButton from '../../Common/Button/TableViewOption';
import useFetch from '../../../utils/CustomHooks/useFetch';
import SearchClearButton from '../../Common/Button/SearchClear';
import axios from 'axios';
import ContentBox from '../List/ContentBox';
import ContentRow from './ContentRow';
import { checkTokenExpire } from '../../../utils/auth';
import * as types from '../typeNew';
import ButtonFrame from '../List/ButtonFrame';
import './ContentCommon.css';
import '../../../zinnoSPACE.css';

function ContentsSearch(props) {
    const { isAddContentMode, onDoubleClick, privacyLevelItemList } = props;
    const loader = useRef(null);
    const [contents, setContents] = useState([]);
    const [isActivateSearch, setIsActivateSearch] = useState(false);
    const [page, setPage] = useState(0);
    const [contentType, setContentType] = React.useState(null);
    const [keyword, setKeyword] = useState('');
    const [isTableView, setIsTableView] = useState(true);
    const [content, setContent] = useState(null);
    const [query, setQuery] = useState({
        type: null,
        keyword: null,
        creator_name: null,
        privacy_level: null,
        sort_key: 'time_created',
        sort_order: 'DESC',
        page: 0,
        limit: 12,
    });

    React.useEffect(() => {
        setContentType(types.CONTENT_TYPE.filter(element => element.type !== 'bundle' && element.type !== 'note'));
    }, []);

    React.useEffect(() => {
        setQuery({
            type: null,
            keyword: null,
            creator_name: null,
            privacy_level: null,
            sort_key: 'time_created',
            sort_order: 'DESC',
            page: 0,
            limit: 12,
        });
        setPage(0);
        setContents([]);
    }, [isAddContentMode]);

    React.useEffect(() => {
        let observer;
        let options = {
            root: null,
            rootMargin: '10px',
            threshold: 1.0,
        };
        if (loader.current) {
            observer = new IntersectionObserver(handleObserver, options);
            observer.observe(loader.current);
        }
        return () => observer && observer.disconnect();
    }, [loader.current]);

    const handleClickContent = value => {
        setContent(value);
    };

    const fetchList = async (objParam, page) => {
        const request = await axios.get(
            `/api/contents?type=${objParam.type}&keyword=${objParam.keyword}&creator_name=${objParam.creator_name}&privacy_level=${objParam.privacy_level}&sort_key=${objParam.sort_key}&sort_order=${objParam.sort_order}&page=${page}&limit=${objParam.limit}&is_bundle_recipe=true`,
            await checkTokenExpire(),
        );
        const { is_success, result } = request.data;
        
        if (is_success) {
            setContents(prev => {
                let li = result.contents.filter(content => !prev.some(el => el.id === content.id));
                return [...prev, ...li];
            });
        }
        return is_success;
    };

    const handleViewMode = value => {
        setIsTableView(value);
    };

    const { loading, error } = useFetch(query, page, fetchList);

    const handleChange = event => {
        setKeyword(event.target.value);
    };

    const handleKeyPress = e => {
        if (e.key === 'Enter') {
            setContents([]);
            setQuery({
                ...query,
                keyword: keyword,
            });
            setPage(0);
        }
    };

    const handleClearKeyword = () => {
        setKeyword('');
        setContents([]);
        setQuery({
            ...query,
            keyword: null,
        });
        setPage(0);
    };

    const handleChangeTypeOption = element => {
        setContents([]);
        setQuery({
            ...query,
            type: element.type ? element.type : null,
        });
        setPage(0);
    };

    const handleChangePrivacyLevelOption = element => {
        setContents([]);
        setQuery({
            ...query,
            privacy_level: element.name ? element.name : null,
        });
        setPage(0);
    };

    const handleObserver = useCallback((entries, observer) => {
        const target = entries[0];

        if (target.isIntersecting) {
            setPage(prev => prev + 1);
            observer.observe(target.target);
        }
    }, []);

    const renderCardList = () => {
        let data = contents.sort((a, b) => new Date(b.time_created) - new Date(a.time_created));
        let result = [];
        for (let element of data) {
            result.push(
                isTableView ? (
                    <ContentRow
                        key={element.id}
                        content={element}
                        onClick={handleClickContent}
                        onDoubleClick={onDoubleClick}
                        selectContent={content}
                        columns={['username', 'date']}
                    />
                ) : (
                    <ContentBox
                        key={element.id}
                        content={element}
                        onClick={handleClickContent}
                        onDoubleClick={onDoubleClick}
                        selectContent={content}
                    />
                ),
            );
        }
        return result;
    };

    return (
        <div className='ContentSearchBody'>
            <div className='SearchBox'>
                <SearchIcon size={24} color={'#838D99'} />
                <input
                    className="InputText"
                    onKeyDown={handleKeyPress}
                    onChange={handleChange}
                    value={keyword}
                    placeholder="Search"
                    onFocus={() => {
                        setIsActivateSearch(true);
                    }}
                    onBlur={() => {
                        setIsActivateSearch(false);
                    }}
                />
                {keyword.length > 0 && <SearchClearButton onClick={handleClearKeyword} />}
            </div>
            <div className='ListHeaderFilterBox'>
                <div className='FilterLayout'>
                    <BaseSelectBox
                        title="Type"
                        item={contentType}
                        onChange={handleChangeTypeOption}
                    />
                    <BaseSelectBox
                        title="Privacy Level"
                        item={privacyLevelItemList}
                        onChange={handleChangePrivacyLevelOption}
                    />
                </div>
                <TableViewOptionButton
                    isTableView={isTableView}
                    onClick={handleViewMode}
                    isDisabledRipple={true}
                />
            </div>
            <div className='ContentsBox'>
                {renderCardList()}
            </div>
        </div>
    )

    // return (
    //     <>
    //         <div className="ContentsSearchContainer">
    //             <div
    //                 className={
    //                     'ContentsSearchBox ' +
    //                     (isActivateSearch || keyword.length > 0 ? 'FrameActivate' : '')
    //                 }
    //             >
    //                 <SearchIcon size={24} color={'#838D99'} />
    //                 <input
    //                     className="InputText"
    //                     onKeyDown={handleKeyPress}
    //                     onChange={handleChange}
    //                     value={keyword}
    //                     placeholder="Search"
    //                     onFocus={() => {
    //                         setIsActivateSearch(true);
    //                     }}
    //                     onBlur={() => {
    //                         setIsActivateSearch(false);
    //                     }}
    //                 />
    //                 {keyword.length > 0 && <SearchClearButton onClick={handleClearKeyword} />}
    //             </div>
    //             <div className="ContentsSearchOption">
    //                 <div className="LeftItem">
    //                     <BaseSelectBox
    //                         title="Type"
    //                         item={contentType}
    //                         onChange={handleChangeTypeOption}
    //                     />
    //                     <BaseSelectBox
    //                         title="Privacy Level"
    //                         item={privacyLevelItemList}
    //                         onChange={handleChangePrivacyLevelOption}
    //                     />
    //                 </div>
    //                 <div className="RightItem">
    //                     <TableViewOptionButton
    //                         isTableView={isTableView}
    //                         onClick={handleViewMode}
    //                         isDisabledRipple={true}
    //                     />
    //                 </div>
    //             </div>
    //             <div className={'ContentList ' + (isTableView ? 'Table' : 'Card')}>
    //                 <>
    //                     {renderCardList()}
    //                     <div style={{ float: 'bottom', height: '10px', marginBottom: '5px' }} ref={loader} />
    //                 </>
    //             </div>
    //             <div className="ActionFrame">
    //                 <ButtonFrame
    //                     text={'Add Content'}
    //                     disabled={content !== null ? false : true}
    //                     onClick={() => onDoubleClick(content)}
    //                 />
    //             </div>
    //         </div>
    //     </>
    // );
}

export default ContentsSearch;
