import React, { useState, useRef, useEffect, useCallback } from 'react';
import BaseSelectBox from '../../../../Common/SelectBox/BaseFrameV2';
import SearchIcon from '../../../../Common/Icon/Search';
import TableViewOptionButton from '../../../../Common/Button/TableViewOption';
import useFetch from '../../../../../utils/CustomHooks/useFetch';
import SearchClearButton from '../../../../Common/Button/SearchClear';
import axios from 'axios';
import ContentBox from './ContentBox';
import { checkTokenExpire } from '../../../../../utils/auth';
import * as types from '../../type';
import { useSelector } from 'react-redux';

function ContentsSearch(props) {
    const { onNotificationOpen, spaceID, onClose, onClickContent, selectContentID } = props;
    const loader = useRef(null);
    const [contents, setContents] = useState([]);
    const [isActivateSearch, setIsActivateSearch] = useState(false);
    const [totalCount, setTotalCount] = useState();
    const [page, setPage] = useState(0);
    const [keyword, setKeyword] = useState('');
    const [searchOptions, setSearchOptions] = useState({
        contentType: types.CONTENT_TYPE[0].type,
    });
    const privacy_level = useSelector(state => state.privacy_level.privacy_level);
    const [privacyLevel, setPrivacyLevel] = useState({});
    const [isTableView, setIsTableView] = useState(true);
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

    useEffect(() => {
        let tempObject = [];
        privacy_level.map(element => {
            tempObject.push({ type: element.id, name: element.level });
        });
        setPrivacyLevel(tempObject);
    }, [privacy_level]);

    const handleViewMode = value => {
        setIsTableView(value);
    };

    const fetchList = async (objParam, page) => {
        const request = await axios.get(
            `/api/contents?type=${objParam.type}&keyword=${objParam.keyword}&creator_name=${objParam.creator_name}&privacy_level=${objParam.privacy_level}&sort_key=${objParam.sort_key}&sort_order=${objParam.sort_order}&page=${page}&limit=${objParam.limit}`,
            await checkTokenExpire(),
        );
        const { is_success, result } = request.data;

        if (is_success) {
            setTotalCount(result.total_count);
            setContents(prev => [...prev, ...result.contents]);
        }
        return is_success;
    };

    const handleOpenContent = async resource_id => {
        const request = await axios.post(
            `/api/space_content_open`,
            {
                space_id: spaceID,
                resource_id,
            },
            await checkTokenExpire(),
        );
        const { is_success, result } = request.data;

        if (is_success) {
            onNotificationOpen('open content', 'success');
            onClose();
        } else {
            onNotificationOpen('error open content', 'error');
        }
        return is_success;
    };

    const { loading, error } = useFetch(query, page, fetchList);

    const handleSelectOption = (optionType, value) => {
        setSearchOptions({
            ...searchOptions,
            [optionType]: value,
        });
        setContents([]);
        setPage(0);
        setQuery({
            ...query,
            keyword: keyword,
            type: value,
        });
    };

    const handleChange = event => {
        setKeyword(event.target.value);
    };

    const handleKeyPress = e => {
        if (keyword === '' || keyword === null) return;

        if (e.key === 'Enter') {
            setContents([]);
            setPage(0);
            setQuery({
                ...query,
                keyword: keyword === '' ? null : keyword,
                type: searchOptions.contentType,
            });
        }
    };

    const handleChangeOption = element => {
        setContents([]);
        setQuery({
            ...query,
            type: element.type ? element.type : null,
        });
        setPage(0);
    };

    const handleResetOptionClick = () => {
        setContents([]);
        setPage(0);
        setSearchOptions({
            contentType: types.CONTENT_TYPE[0].type,
        });
        setKeyword('');
        setQuery({
            type: null,
            keyword: null,
            creator_name: null,
            privacy_level: null,
            sort_key: 'time_created',
            sort_order: 'DESC',
            page: null,
            limit: 10,
        });
    };

    const handleObserver = useCallback((entries, observer) => {
        const target = entries[0];

        if (target.isIntersecting) {
            setPage(prev => prev + 1);
            observer.observe(target.target);
        }
    }, []);

    useEffect(() => {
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

    const renderContentBoxes = () => {
        if (contentBoxes.length !== 0) {
            return (
                <>
                    {contentBoxes}
                    <div style={{ height: '10px' }} ref={loader} />
                </>
            );
        }
    };

    const contentBoxes = contents.map(element => (
        <ContentBox
            key={element.id}
            content={element}
            onClick={onClickContent}
            onDoubleClick={handleOpenContent}
        />
    ));

    return (
        <>
            <div className="ContentsSearchContainer">
                <div
                    className={
                        isActivateSearch || keyword.length > 0
                            ? 'FrameActivate ContentsSearchBox'
                            : 'ContentsSearchBox'
                    }
                >
                    <SearchIcon size={24} color={'#B8BEC5'} />
                    <input
                        onKeyPress={handleKeyPress}
                        onChange={handleChange}
                        value={keyword}
                        placeholder="Search"
                        onFocus={() => {
                            setIsActivateSearch(true);
                        }}
                        onBlur={() => {
                            setIsActivateSearch(false);
                        }}
                    ></input>
                    {keyword.length > 0 && <SearchClearButton onClick={() => setKeyword('')} />}
                </div>
                <div className="ContentsSearchOption">
                    <div className="LeftItem">
                        <BaseSelectBox
                            title="Type"
                            item={types.CONTENT_TYPE}
                            onChange={handleChangeOption}
                        />
                        <BaseSelectBox
                            title="Privacy Level"
                            item={privacyLevel}
                            onChange={handleChangeOption}
                        />
                    </div>
                    <div className="RightItem">
                        <TableViewOptionButton isTableView={isTableView} onClick={handleViewMode} />
                    </div>
                </div>
                <div className="ContentList">
                    <>
                        {contents.map(element => (
                            <ContentBox
                                key={element.id}
                                content={element}
                                onClick={(type, id) => {
                                    if (id === selectContentID) {
                                        onClickContent(null, null);
                                    } else {
                                        onClickContent(type, id);
                                    }
                                }}
                                selectContentID={selectContentID}
                                onDoubleClick={handleOpenContent}
                            />
                        ))}
                        <div style={{ float: 'bottom', height: '10px' }} ref={loader} />
                    </>
                </div>
            </div>
        </>
    );
}

export default ContentsSearch;
