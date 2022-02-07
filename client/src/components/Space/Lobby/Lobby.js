import React, { useEffect, useState, useRef, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Stack } from '@mui/material';
import SearchBox from './SearchBox';
import '../Style/Lobby.css';
import CreateSpaceButton from './CreateSpaceButton';
import LobbyCard from './LobbyCard';
import { addSpaceListData } from '../../../actions';
import useFetch from '../../../utils/CustomHooks/useFetch';
import axios from 'axios';
import { authorizeRequest, fetchToken } from '../../../utils/token';

const Lobby = () => {
    const dispatch = useDispatch();
    const spaces = useSelector(state => state.spaces);

    //infinite scroll
    const [page, setPage] = useState(0);
    const [query, setQuery] = useState({
        content_type: null,
        keyword: null,
        creator_name: null,
        is_public: null,
        sort_key: null,
        sort_order: null,
        limit: 8,
    });
    const loader = useRef(null);
    const fetchList = async(objParam, page) => {
        const request = await axios.get(
            `/api/spaces?content_type=${objParam.content_type}&keyword=${objParam.keyword}&creator_name=${objParam.creator_name}&is_public=${objParam.is_public}&sort_key=${objParam.sort_key}&sort_order=${objParam.sort_order}&page=${page}&limit=${objParam.limit}`,
            authorizeRequest(),
        );
        const { is_success, result, message } = request.data;
        if (is_success && result.spaces.length > 0) {
            dispatch(addSpaceListData(result.spaces));
        }
        return is_success;
    };
    const { loading, error } = useFetch(query, page, fetchList);

    useEffect(() => {
        // returned function will be called on component unmount
        return () => {};
    }, []);

    const handleObserver = useCallback(entries => {
        const target = entries[0];
        if (target.isIntersecting) {
            setPage(prev => prev + 1);
        }
    }, []);

    useEffect(() => {
        const option = {
            root: null,
            rootMargin: '20px',
            threshold: 0,
        };
        const observer = new IntersectionObserver(handleObserver, option);
        if (loader.current) observer.observe(loader.current);
    }, [handleObserver]);

    return (
        <Stack direction="column" justifyContent="flex-start" alignItems="flex-start" spacing={0}>
            <content className="TopLayout">
                <label className="Title">Spaces</label>
                <label className="SubTitle">
                    메타버스 공간에서 다양한 유저와 함께 컨텐츠를 공유할 수 있는 공간.
                </label>
                <div className="Search">
                    <SearchBox />
                </div>
            </content>
            <Stack direction="column" justifyContent="center" alignItems="center" spacing={4} sx={{overflowX:'scroll'}}>
                <Stack direction="row" justifyContent="center" alignItems="center" spacing={4}>
                    <CreateSpaceButton />

                    <div>
                        {spaces.length !== 0 &&
                            spaces.spaces.map(element => <LobbyCard />)}
                    </div>
                </Stack>
            </Stack>
            {loading && <p>Loading...</p>}
            {error && <p>Error!</p>}
            <div ref={loader} />
        </Stack>
    );
};

export default Lobby;
