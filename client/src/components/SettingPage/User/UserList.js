import * as React from 'react';
import '../Style/User.css';
import CompanyFilterDropdown from '../../Common/SelectBox/CompanyFilterDropdown';
import { useDispatch, useSelector } from 'react-redux';
import { fetchCompanyList } from '../../../actions';
import { TableContainer, Table, TableHead, TableRow, TableCell, TableBody } from '@mui/material';
import SearchBox from '../../Common/ETC/SearchBox';
import SelectBaseFrame from '../../Common/SelectBox/BaseFrame';
import * as constants from './UserConstant';
import axios from 'axios';
import { authorizeRequest } from '../../../utils/token';

const Lobby = () => {
    const companies = useSelector(state => state.companies.data);
    const current_user = useSelector(state => state.current_user.data);
    const dispatch = useDispatch();

    React.useEffect(() => {
        dispatch(fetchCompanyList());
        fetchUsers(null, null)
    }, []);

    const handleSelect = id => {};

    const fetchUsers = async (companyID, keyword) => {
        const request = await axios.get(`/api/company_user`, authorizeRequest());
        const { is_success, result } = request.data;
        if (is_success) {
            console.log(result)
        } else {
        }
    };

    return (
        <>
            <div className="UserContainer">
                {current_user.is_system_admin && companies.length > 0 && (
                    <CompanyFilterDropdown data={companies} onSelect={handleSelect} />
                )}
                <div className="H8 UserLabel">
                    <label>User : 15 (limit : 300)</label>
                </div>
                <div className="SearchContainer">
                    <div className="OptionFrame">
                        <SearchBox
                            width="15.54rem"
                            height="2.5rem"
                            isDetailSearchOption={false}
                            isDetailSearchWindow={false}
                            searchType={'User'}
                            onKeyPress={null}
                            onDetailSearchClick={null}
                            onSearchList={null}
                            searchList={[]}
                            keyword={''}
                            onChangeKeyword={null}
                            detailSearchComponent={null}
                            onDetailSearchCancel={null}
                        />
                    </div>
                    <div className="OptionFrame">
                        <SelectBaseFrame
                            title="Content Type"
                            width="160px"
                            height="2.25rem"
                            item={constants.userState}
                            icon={null}
                            onClick={null}
                            optionType="contentType"
                            activateOption={constants.userState[0]}
                        />
                    </div>
                </div>

                <TableContainer>
                    <Table sx={{ minWidth: 650 }} aria-label="simple table">
                        <TableHead>
                            <TableRow>
                                <TableCell>User</TableCell>
                                <TableCell align="left">Last Activity</TableCell>
                                <TableCell align="left">Status</TableCell>
                                <TableCell align="left"></TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {/* {rows.map(row => (
                                <TableRow
                                    key={row.name}
                                    sx={{ '&:last-child td, &:last-child th': { border: 0 } }}
                                >
                                    <TableCell component="th" scope="row">
                                        {row.name}
                                    </TableCell>
                                    <TableCell align="right">{row.calories}</TableCell>
                                    <TableCell align="right">{row.fat}</TableCell>
                                    <TableCell align="right">{row.carbs}</TableCell>
                                    <TableCell align="right">{row.protein}</TableCell>
                                </TableRow>
                            ))} */}
                        </TableBody>
                    </Table>
                </TableContainer>
            </div>
        </>
    );
};

export default Lobby;
