import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Avatar, Card, Icon, Popover, Result } from 'antd';
import Profile from '../Profile';
import { selectModule } from '../../actions';
import requireAuth from '../../utils/requireAuth';
import logo from '../../assets/logo.png';
import styles from './Home.module.css';

const { Meta } = Card;
const MENU = [
  { image: 'https://via.placeholder.com/600/32a0fa/ffffff?text=Image+Placeholder', link: '/contents/list', name: 'CMS' },
  { image: 'https://via.placeholder.com/600/ff4f00/ffffff?text=Image+Placeholder', link: '/job/list', name: 'ToDo' },
  { image: 'https://via.placeholder.com/600/000000/ffffff?text=Image+Placeholder', link: '/maintenance/list', name: 'Maintenance' },
  { image: 'https://via.placeholder.com/600/ffff00/000000?text=Image+Placeholder', link: '/iot/list', name: 'IoT' }
]

class Home extends Component {
  constructor(props) {
    super(props);
    this.renderMenuCard = this.renderMenuCard.bind(this);
    this.renderSetupIcon = this.renderSetupIcon.bind(this);
    this.renderAvatar = this.renderAvatar.bind(this);
  }

  componentDidMount() {
    this.props.selectModule('');
  }

  renderMenuCard() {
    const MERGED_MENU = this.props.modules.data.map(module => ({ ...module, ...MENU.find(item => item.name === module.name) }));
    const DYNAMIC_MENU = this.props.current_user.data.is_admin ? MENU : MERGED_MENU;

    if (this.props.modules.is_fetching === null || this.props.modules.is_fetching) {
      return null;
    }

    if (!this.props.current_user.data.is_admin && this.props.modules.data.length === 0) {
      return (
        <Result
          status='warning'
          title='No modules were found. Please contact your system administrator'
          style={{ margin: 'auto' }}
        />
      );
    }

    return DYNAMIC_MENU.map(({ image, link, name }) => (
      <Card
        hoverable
        key={name}
        className={styles.Card}
        style={{ width: '20em' }}
        cover={<img alt='menu' src={image} />}
        onClick={() => {
          this.props.selectModule(name);
          this.props.history.push(link);
        }}
      >
        <Meta title={name} />
      </Card>
    ));
  }

  renderSetupIcon() {
    if (this.props.current_user.data.is_admin) {
      return (
        <Icon
          type='setting'
          className={styles.SetupButton}
          onClick={() => this.props.history.push('/admin/company')}
        />
      );
    }

    return null;
  }

  renderAvatar() {
    if (this.props.current_user.data.first_name) {
      return (
        <Avatar
          size='large'
          className={styles.Avatar}
        >
          {this.props.current_user.data.first_name.charAt(0)}
        </Avatar>
      );
    }

    return null;
  }

  render() {
    return (
      <div className={styles.HomeContainer}>
        <div className={styles.IconContainer}>
          {this.renderSetupIcon()}
          <Popover
            trigger='click'
            placement='bottomRight'
            content={<Profile />}
          >
            {this.renderAvatar()}
          </Popover>
        </div>
        <div className={styles.LogoContainer}>
          <img
            alt='logo'
            src={logo}
          />
          <h1 className={styles.Header}>Make Workforce Smarter</h1>
        </div>
        <div className={styles.CardContainer}>
          {this.renderMenuCard()}
        </div>
      </div>
    );
  }
}

function mapStateToProps({ current_user, modules }) {
  return {
    current_user,
    modules
  };
}

export default requireAuth(connect(mapStateToProps, { selectModule })(Home));