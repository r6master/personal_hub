import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Link, withRouter } from 'react-router-dom';
import axios from 'axios';
import { Layout, Menu } from 'antd';
import styles from './Sidebar.module.css';
import { setToken, setRefreshToken, extractMenuByID } from '../../utils/auth';

const { Sider } = Layout;

class SubMenu extends Component {
    constructor(props) {
        super(props);
        this.state = { selectedMenu: null };
        this.handleMenuClick = this.handleMenuClick.bind(this);
    }

    componentDidMount() {
        this.setState({ selectedMenu: this.props.location.pathname });
    }

    componentDidUpdate(prevProps) {
        if (prevProps.selected_module.id !== this.props.selected_module.id) {
            this.setState({ selectedMenu: this.props.location.pathname });
        }
        if (prevProps.location !== this.props.location) {
            this.setState({ selectedMenu: this.props.location.pathname });
        }
    }

    handleMenuClick(url) {
        this.setState({ selectedMenu: url });
    }

    render() {
        return (
            <Sider
                breakpoint="xl"
                className={styles.SubMenu}
                collapsed={this.props.collapsed}
                collapsedWidth={0}
                trigger={null}
                width={170}
            >
                <Menu className={styles.SubMenuItem} selectedKeys={[this.state.selectedMenu]}>
                    {this.props.level2Menus.map(({ feature_id, feature_name, url }) => {
                        const submenus = extractMenuByID(this.props.level3Menus, feature_id);
                        console.log(this.state.selectedMenu, 'sub');
                        if (submenus.length > 0) {
                            return (
                                <Menu.ItemGroup title={feature_name} key={feature_id}>
                                    {submenus.map(({ feature_id, feature_name, url }) =>
                                        url ? (
                                            <Menu.Item
                                                className={styles.Level3Menu}
                                                key={url}
                                                onClick={() => this.handleMenuClick(url)}
                                            >
                                                <Link to={url}>{feature_name}</Link>
                                            </Menu.Item>
                                        ) : (
                                            <Menu.Item
                                                className={styles.Level3Menu}
                                                key={feature_id}
                                                onClick={() => this.handleMenuClick(url)}
                                            >
                                                {feature_name}
                                            </Menu.Item>
                                        ),
                                    )}
                                </Menu.ItemGroup>
                            );
                        }

                        if (feature_name === 'Logout') {
                            return (
                                <Menu.Item
                                    className={styles.Level2Menu}
                                    key={feature_id}
                                    onClick={async () => {
                                        await axios.get('/api/logout');
                                        setToken('');
                                        setRefreshToken('');

                                        window.location.href = '/';
                                    }}
                                >
                                    <span>Logout</span>
                                </Menu.Item>
                            );
                        }

                        if (url) {
                            return (
                                <Menu.Item
                                    className={styles.Level2Menu}
                                    key={url}
                                    onClick={() => this.handleMenuClick(url)}
                                >
                                    <Link to={url}>{feature_name}</Link>
                                </Menu.Item>
                            );
                        } else {
                            return (
                                <Menu.Item
                                    className={styles.Level2Menu}
                                    key={feature_id}
                                    onClick={() => this.handleMenuClick(url)}
                                >
                                    {feature_name}
                                </Menu.Item>
                            );
                        }
                    })}
                </Menu>
            </Sider>
        );
    }
}

function mapStateToProps({ current_user, selected_module }) {
    return {
        selected_module,
        level2Menus: extractMenuByID(current_user.data.menu?.level_2_menus, selected_module.id),
        level3Menus: current_user.data.menu?.level_3_menus,
    };
}

export default withRouter(connect(mapStateToProps)(SubMenu));
