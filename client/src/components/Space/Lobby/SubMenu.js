import { Menu, MenuItem } from '@mui/material';
import Axios from 'axios';
import React, { useState } from 'react';
import { useEffect } from 'react';
import { useSelector } from 'react-redux';
import { Link, useLocation } from 'react-router-dom';
import { extractMenuByID, setRefreshToken, setToken } from '../../../utils/auth';

function SubMenu(props) {
    const { level1FeatureId } = props;
    const location = useLocation();

    const level2Menus = useSelector(state => state.current_user.data.menu?.level_2_menus);
    const level3Menus = useSelector(state => state.current_user.data.menu?.level_3_menus);
    const selected_module = useSelector(state => state.selected_module);

    const [selectedMenu, setSelectedMenu] = useState();

    useEffect(() => {
        setSelectedMenu(location.pathname);
    }, []);

    useEffect(() => {
        setSelectedMenu(location.pathname);
    }, [selected_module.id]);

    useEffect(() => {
        setSelectedMenu(location.pathname);
    }, [location]);

    const handleMenuClick = url => {
        setSelectedMenu(url);
    };

    return (
        <>
            {level2Menus.map(({ feature_id, parent_id, feature_name, url }) => {
                if (parent_id === 6000) {
                    const submenus = extractMenuByID(level3Menus, feature_id);
                    console.log(submenus, 'sub');
                    if (submenus.length > 0) {
                        return (
                            <>
                                <div>{feature_name}</div>
                                {submenus.map(({ feature_id, feature_name, url }) => (
                                    <>
                                        {url ? (
                                            <MenuItem key={url}>
                                                <Link to={url}>{feature_name}</Link>
                                            </MenuItem>
                                        ) : (
                                            <MenuItem key={feature_id}>{feature_name}</MenuItem>
                                        )}
                                    </>
                                ))}
                            </>
                        );
                    }
                }
                if (parent_id === 8000) {
                    if (feature_name === 'Logout') {
                        return (
                            <MenuItem
                                key={feature_id}
                                onClick={async () => {
                                    await Axios.get('/api/logout');
                                    setToken('');
                                    setRefreshToken('');

                                    window.location.href = '/';
                                }}
                            >
                                <span>Logout</span>
                            </MenuItem>
                        );
                    }

                    if (url) {
                        return (
                            <MenuItem key={url} onClick={() => handleMenuClick(url)}>
                                <Link to={url}>{feature_name}</Link>
                            </MenuItem>
                        );
                    } else {
                        return (
                            <MenuItem key={feature_id} onClick={() => handleMenuClick(url)}>
                                {feature_name}
                            </MenuItem>
                        );
                    }
                }

                // const submenus = extractMenuByID(level3Menus, feature_id);
                // console.log(submenus, 'sub');
                // if (submenus.length > 0) {
                //     return (
                //         <>
                //             <div>{feature_name}</div>
                //             {submenus.map(({ feature_id, feature_name, url }) => (
                //                 <>
                //                     {url ? (
                //                         <MenuItem key={url}>
                //                             <Link to={url}>{feature_name}</Link>
                //                         </MenuItem>
                //                     ) : (
                //                         <MenuItem key={feature_id}>{feature_name}</MenuItem>
                //                     )}
                //                 </>
                //             ))}
                //         </>
                //     );
                // }
                // if (feature_name === 'Logout') {
                //     return (
                //         <MenuItem
                //             key={feature_id}
                //             onClick={async () => {
                //                 await Axios.get('/api/logout');
                //                 setToken('');
                //                 setRefreshToken('');

                //                 window.location.href = '/';
                //             }}
                //         >
                //             <span>Logout</span>
                //         </MenuItem>
                //     );
                // }

                // if (url) {
                //     return (
                //         <MenuItem key={url} onClick={() => handleMenuClick(url)}>
                //             <Link to={url}>{feature_name}</Link>
                //         </MenuItem>
                //     );
                // } else {
                //     return (
                //         <MenuItem key={feature_id} onClick={() => handleMenuClick(url)}>
                //             {feature_name}
                //         </MenuItem>
                //     );
                // }
            })}
        </>
    );
}

export default SubMenu;
