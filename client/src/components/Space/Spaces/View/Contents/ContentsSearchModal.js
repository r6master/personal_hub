import * as React from 'react';
import { useState } from 'react';
import ButtonBaseFrame from '../../../../Common/Button/BaseFrame';
import BaseFrame from '../../../../Common/Modal/BaseFrame';
import CloudIcon from '../../../../Common/Icon/Cloud';
import SearchIcon from '../../../../Common/Icon/Search';
import AttachmentIcon from '../../../../Common/Icon/Attachment';
import Loading from '../../../../Common/Icon/Loading1';
import BaseFrameSelect from '../../../../Common/SelectBox/BaseFrame';
import * as ColorTypes from '../../../../Common/Style/ColorType';
import '../../../Style/Spaces.css';
import * as types from '../../type';
import axios from 'axios';
import { authorizeRequest } from '../../../../../utils/token';
import useFetch from '../../../../../utils/CustomHooks/useFetch';
import ContentBox from './ContentBox';

const ContentsSearchModal = props => {
    const { isOpen, onClose, onNotificationOpen, spaceID } = props;
    const loader = React.useRef(null);
    const [contents, setContents] = useState(null);
    const [totalCount, setTotalCount] = useState(0);
    const [keyword, setKeyword] = useState('');
    const [searchOptions, setSearchOptions] = useState({
        contentType: types.CONTENT_TYPE[0].type,
    });
    //infinite scroll
    const [page, setPage] = useState(0);
    const [query, setQuery] = useState({
        type: null,
        keyword: null,
        creator_name: null,
        privacy_level: null,
        sort_key: 'time_created',
        sort_order: 'DESC',
        page: null,
        limit: 10,
    });

    const fetchList = async (objParam, page) => {
        const request = await axios.get(
            `/api/contents?type=${objParam.type}&keyword=${objParam.keyword}&creator_name=${objParam.creator_name}&privacy_level=${objParam.privacy_level}&sort_key=${objParam.sort_key}&sort_order=${objParam.sort_order}&page=${page}&limit=${objParam.limit}`,
            authorizeRequest(),
        );
        const { is_success, result } = request.data;
        if (is_success) {
            setTotalCount(result.total_count);
            setContents(result.contents);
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

    const handleObserver = React.useCallback((entries, observer) => {
        const target = entries[0];
        if (target.isIntersecting) {
            setPage(prev => prev + 1);
            observer.observe(target.target);
        }
    }, []);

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
    }, [loader]);

    const handleSelectOption = (optionType, value) => {
        setSearchOptions({
            ...searchOptions,
            [optionType]: value,
        });
    };

    const handleChange = event => {
        setKeyword(event.target.value);
    };

    const handleKeyPress = e => {
        if (keyword === '' || keyword === null) return;

        if (e.key === 'Enter') {
            setQuery({
                ...query,
                keyword: keyword,
                type: searchOptions.contentType,
            });
        }
    };

    const handleSearchClick = () => {
        setQuery({
            ...query,
            keyword: keyword,
            type: searchOptions.contentType,
        });
    };

    const handleResetOptionClick = () => {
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

    const handleCloseModal = () => {
        handleResetOptionClick();
        onClose();
    };

    const renderContents = (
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
                <div class="ContentType">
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
                <div className="ContentList">
                    {contents &&
                        contents.map(element => (
                            <ContentBox content={element} onDoubleClick={handleOpenContent} />
                        ))}
                    <div style={{ height: '10px' }} ref={loader} />
                </div>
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

    return (
        <BaseFrame
            title={'Contents Search'}
            icon={<CloudIcon size={34} color={ColorTypes.MAINBLUE} />}
            isOpen={isOpen}
            onClick={handleCloseModal}
            contents={renderContents}
            width={'759px'}
        />
    );
};

export default ContentsSearchModal;
