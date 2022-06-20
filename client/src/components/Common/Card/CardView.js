import { TablePagination } from '@mui/material';
import { Grid } from '@mui/material';
import React from 'react';
import { useEffect } from 'react';
import BaseCard from './BaseCard';

const CardView = props => {
    const {
        cardData,
        actions,
        onClick,
        page,
        onPageChange,
        rowsPerPage,
        onRowsPerPageChange,
        selectedCard,
    } = props;

    useEffect(() => {
        console.log(cardData);
    }, [cardData]);
    return (
        <div>
            <Grid container spacing={1}>
                {cardData.data
                    .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                    .map(data => (
                        <Grid item xs={6} sm={4} md={4} lg={2.4} key={data.id}>
                            <BaseCard
                                data={data}
                                actions={actions}
                                onClick={onClick}
                                selectedCard={selectedCard}
                            />
                        </Grid>
                    ))}
            </Grid>
            <TablePagination
                rowsPerPageOptions={[10, 25]}
                component="div"
                count={cardData.totalCount}
                rowsPerPage={rowsPerPage}
                page={page}
                onPageChange={onPageChange}
                onRowsPerPageChange={onRowsPerPageChange}
            />
        </div>
    );
};

export default React.memo(CardView);
