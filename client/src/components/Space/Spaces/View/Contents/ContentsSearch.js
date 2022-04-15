import React, { useState, useRef, useEffect, useCallback } from 'react';
import ButtonBaseFrame from '../../../../Common/Button/BaseFrame';
import SearchIcon from '../../../../Common/Icon/Search';
import AttachmentIcon from '../../../../Common/Icon/Attachment';
import Loading from '../../../../Common/Icon/Loading1';
import BaseFrameSelect from '../../../../Common/SelectBox/BaseFrame';
import * as ColorTypes from '../../../../Common/Style/ColorType';
import useFetch from '../../../../../utils/CustomHooks/useFetch';
import axios from 'axios';
import ContentBox from './ContentBox';
import { authorizeRequest } from '../../../../../utils/token';
import * as types from '../../type';

function ContentsSearch(props) {
    const { onNotificationOpen, spaceID, onClose, onClick3dContent } = props;
    const loader = useRef(null);
    // const [contents, setContents] = useState(null);
    const [contents, setContents] = useState([]);
    const [totalCount, setTotalCount] = useState();
    const [page, setPage] = useState(0);

    const [keyword, setKeyword] = useState('');
    const [searchOptions, setSearchOptions] = useState({
        contentType: types.CONTENT_TYPE[0].type,
    });
    const [query, setQuery] = useState({
        type: null,
        keyword: null,
        creator_name: null,
        privacy_level: null,
        sort_key: 'time_created',
        sort_order: 'DESC',
        page: 0,
        limit: 10,
    });

    // useEffect(() => {
    //     console.log(page);
    // }, [query]);

    const fetchList = async (objParam, page) => {
        const request = await axios.get(
            `/api/contents?type=${objParam.type}&keyword=${objParam.keyword}&creator_name=${objParam.creator_name}&privacy_level=${objParam.privacy_level}&sort_key=${objParam.sort_key}&sort_order=${objParam.sort_order}&page=${page}&limit=${objParam.limit}`,
            authorizeRequest(),
        );
        const { is_success, result } = request.data;

        if (is_success) {
            setTotalCount(result.total_count);
            setContents(prev => [...prev, ...result.contents]);
            // setContents(result.contents);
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
            authorizeRequest(),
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
                keyword: keyword,
                type: searchOptions.contentType,
            });
        }
    };

    const handleSearchClick = () => {
        setPage(0);
        setContents([]);
        setQuery({
            ...query,
            keyword: keyword,
            type: searchOptions.contentType,
        });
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
            onClick={onClick3dContent}
            onDoubleClick={handleOpenContent}
        />
    ));

    return (
        <>
            <div className="ContentsSearchContainer">
                <div id="ContentsSearchBox">
                    <SearchIcon size={20} color={ColorTypes.ICON_GRAY} />
                    <input
                        onKeyPress={handleKeyPress}
                        onChange={handleChange}
                        value={keyword}
                        placeholder="File name, Creator name, etc"
                    ></input>
                </div>
                <div className="ContentType">
                    <BaseFrameSelect
                        title="Content Type"
                        width="auto"
                        height="2.25rem"
                        item={types.CONTENT_TYPE}
                        icon={<AttachmentIcon size={20} color={ColorTypes.SELECT_GRAY} />}
                        onClick={handleSelectOption}
                        optionType="contentType"
                        activateOption={searchOptions.contentType}
                    />
                    <div className="Space" />
                </div>

                <div className="ContentList">{renderContentBoxes()}</div>
            </div>
            <div className="ContentsSearchLayout">
                <ButtonBaseFrame
                    title="ResetOption"
                    width={'166px'}
                    height={'32px'}
                    isLoading={false}
                    isOutlined={false}
                    isBorderNone={true}
                    baseColor={ColorTypes.SEARCH_CROSS_GRAY}
                    onClick={handleResetOptionClick}
                    fontSize={'12px'}
                    icon={<Loading size={20} color={ColorTypes.SEARCH_CROSS_GRAY} />}
                />
                <div>
                    <ButtonBaseFrame
                        title="Search"
                        width={'166px'}
                        height={'32px'}
                        isLoading={false}
                        isOutlined={false}
                        baseColor={ColorTypes.MAINBLUE}
                        onClick={handleSearchClick}
                        fontSize={'12px'}
                    />
                </div>
            </div>
        </>
    );
}

export default ContentsSearch;
