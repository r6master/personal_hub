import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useHistory } from 'react-router';
import { fetchRelatedArc } from '../../actions';
import BaseCard from '../Common/Card/BaseCard';

const RelatedARC_WIP = props => {
    const history = useHistory();
    const dispatch = useDispatch();
    const relatedArc = useSelector(state => state.related_arc);
    const { id } = useSelector(state => state.resources.resource);

    const [selectedCard, setSelectedCard] = useState('');

    useEffect(() => {
        const fetchData = async () => await dispatch(fetchRelatedArc(id));
        fetchData();
    }, [dispatch, id]);

    const handleCardClick = (e, dataId) => {
        if (selectedCard === dataId) return;
        setSelectedCard(dataId);
    };

    const handleDoubleClick = (e, id) => {
        history.push(`/3da/view/${id}`);
    };

    return (
        <div className="RelatedARCContainer">
            {relatedArc.data.map(data => (
                <BaseCard data={data} onClick={handleCardClick} onDoubleClick={handleDoubleClick} />
            ))}
        </div>
    );
};

export default RelatedARC_WIP;
