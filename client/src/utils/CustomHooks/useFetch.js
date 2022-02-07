import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';

function useFetch(query, page, onFetchList) {
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);

    const sendQuery = useCallback(async () => {
        setLoading(true);
        setError(false);
        const res = await onFetchList(query, page);

        if(!res){
            setError(false);
        }

        setLoading(false);
    }, [query, page]);

    useEffect(() => {
        sendQuery(query);
    }, [query, sendQuery, page]);

    return { loading, error };
}

export default useFetch;
