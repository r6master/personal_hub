/* eslint-disable */
import React, { useState, useRef, useEffect, useCallback } from 'react';
import BaseSelectBox from '../../Common/SelectBox/BaseFrameV2';
import SearchIcon from '../../Common/Icon/Search';
import TableViewOptionButton from '../../Common/Button/TableViewOption';
import useFetch from '../../../utils/CustomHooks/useFetch';
import SearchClearButton from '../../Common/Button/SearchClear';
import axios from 'axios';
import ContentBox from './ContentBox';
import ContentRow from './ContentRow';
import { checkTokenExpire } from '../../../utils/auth';
import * as types from '../../type';
import { useSelector } from 'react-redux';

function ContentsSearch(props) {
    const { isAddContentMode, onDoubleClick } = props;
    const loader = useRef(null);
    const [contents, setContents] = useState([]);
    const [isActivateSearch, setIsActivateSearch] = useState(false);
    const [page, setPage] = useState(0);
    const [cotentType, setContentType] = React.useState(null);
    const [keyword, setKeyword] = useState('');
    const privacy_level = useSelector(state => state.privacy_level.privacy_level);
    const [privacyLevel, setPrivacyLevel] = useState({});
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

    

    useEffect(() => {
        setContentType(types.CONTENT_TYPE.filter(element=>element.type !== 'bundle'));
    }, []);

    useEffect(() => {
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
        setContents([])
    }, [isAddContentMode]);

    useEffect(() => {
        let tempObject = [];
        privacy_level.map(element => {
            tempObject.push({ type: element.id, name: element.level });
        });
        setPrivacyLevel(tempObject);
    }, [privacy_level]);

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

    const handleClickContent = resource => {
        setContent(resource);
    };

    const fetchList = async (objParam, page) => {
        const request = await axios.get(
            `/api/contents?type=${objParam.type}&keyword=${objParam.keyword}&creator_name=${objParam.creator_name}&privacy_level=${objParam.privacy_level}&sort_key=${objParam.sort_key}&sort_order=${objParam.sort_order}&page=${page}&limit=${objParam.limit}`,
            await checkTokenExpire(),
        );
        const { is_success, result } = request.data;
        const resource = result.contents.filter(element=>element.type !== 'bundle');
        if (is_success) {
            setContents(prev => [...prev, ...resource]);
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
        if (keyword === '' || keyword === null) return;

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

    const renderCardList = contents.map(element =>
        isTableView ? (
            <ContentRow
                key={element.id}
                content={element}
                onClick={handleClickContent}
                onDoubleClick={onDoubleClick}
                selectContent={content}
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
                    {keyword.length > 0 && <SearchClearButton onClick={handleClearKeyword} />}
                </div>
                <div className="ContentsSearchOption">
                    <div className="LeftItem">
                        <BaseSelectBox
                            title="Type"
                            item={cotentType}
                            onChange={handleChangeTypeOption}
                        />
                        <BaseSelectBox
                            title="Privacy Level"
                            item={privacyLevel}
                            onChange={handleChangePrivacyLevelOption}
                        />
                    </div>
                    <div className="RightItem">
                        <TableViewOptionButton isTableView={isTableView} onClick={handleViewMode} />
                    </div>
                </div>
                <div className={isTableView ? 'ContentList Table' : 'ContentList Card'}>
                    <>
                        {renderCardList}
                        <div style={{ float: 'bottom', height: '10px' }} ref={loader} />
                    </>
                </div>
                <div className="ActionFrame">
                    <button
                        className="AddContentButton ButtonText"
                        onClick={() => {
                            if (content) onDoubleClick(content);
                        }}
                    >
                        Add Content
                    </button>
                </div>
            </div>
        </>
    );
}

export default ContentsSearch;
