import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Avatar, Card, Icon, Popover, Result, Row, Col } from 'antd';
import Profile from '../Profile';
import { selectModule } from '../../actions';
import requireAuth from '../../utils/requireAuth';
import logo from '../../assets/logo.png';
import cms from '../../assets/cms.png';
import todo from '../../assets/todo.png';
import maintenance from '../../assets/maintenance.png';
import iot from '../../assets/iot.png';
import styles from './Home.module.css';

const { Meta } = Card;
const MENU = [
  { image: cms, link: '/contents/list', name: 'CMS' },
  { image: iot, link: '/iot/list', name: 'IoT' },
  { image: maintenance, link: '/maintenance/list', name: 'Maintenance' },
  { image: todo, link: '/job/list', name: 'ToDo' }
];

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
    const ModuleCards = (
      <Row gutter={[24, 24]} justify='space-around'>
        {DYNAMIC_MENU.map(({ image, link, name }) => (
          <Col key={name} xl={6} lg={12} md={12} sm={24} xs={24}>
            <Card
              hoverable
              className={styles.Card}
              cover={(
                <img
                  alt='menu'
                  src={image}
                  width={260}
                  height={260}
                  style={{ objectFit: 'contain' }}
                />
              )}
              onClick={() => {
                this.props.selectModule(name);
                this.props.history.push(link);
              }}
            >
              <Meta title={name} />
            </Card>
          </Col>
        ))}
      </Row>
    );

    if (this.props.current_user.data.is_admin) {
      return ModuleCards;
    }

    if (this.props.modules.is_fetching === null || this.props.modules.is_fetching) {
      return null;
    }

    if (this.props.modules.data.length === 0) {
      return (
        <Result
          status='warning'
          title='No modules were found. Please contact your system administrator'
          style={{ margin: 'auto' }}
        />
      );
    }

    return ModuleCards;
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
            style={{ mixBlendMode: 'multiply' }}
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