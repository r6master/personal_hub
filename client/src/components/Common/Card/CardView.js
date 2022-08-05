import React from 'react';
import Pagination from '../ETC/Pagination';
import BaseCard from './BaseCard';

const CardView = props => {
    const { data, actions, onClick, onDoubleClick, page, onPageChange, selectedCard } = props;

    return (
        <>
            <div className="CardViewContainer">
                {data.map(data => (
                    <BaseCard
                        data={data}
                        actions={actions}
                        onClick={onClick}
                        selectedCard={selectedCard}
                        onDoubleClick={onDoubleClick}
                    />
                ))}
            </div>
            {page.totalPage > 0 && <Pagination page={page} onChangePage={onPageChange} />}
        </>
    );
};

export default React.memo(CardView);
