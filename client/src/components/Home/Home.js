import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Avatar, Card, Typography } from 'antd';
import { selectModule } from '../../actions';
import styles from './Home.module.css';

const { Meta } = Card;
const { Title } = Typography;
const MENU = [
  { title: 'Contents Manager', image: 'https://via.placeholder.com/600?text=Image+Placeholder', link: '/contents' },
  { title: 'Job Manager', image: 'https://via.placeholder.com/600?text=Image+Placeholder' },
  { title: 'Maintenance Manager', image: 'https://via.placeholder.com/600?text=Image+Placeholder' },
  { title: 'IoT Manager', image: 'https://via.placeholder.com/600?text=Image+Placeholder' }
]

class Home extends Component {
  constructor(props) {
    super(props);
    this.renderMenuCard = this.renderMenuCard.bind(this);
  }

  componentDidMount() {
    this.props.selectModule('');
  }

  renderMenuCard() {
    return MENU.map(({ title, image, link }) => (
      <Card
        hoverable
        key={title}
        style={{ width: '20em' }}
        cover={<img alt='menu' src={image} />}
        onClick={() => {
          this.props.selectModule(title);
          this.props.history.push(link);
        }}
      >
        <Meta title={title} />
      </Card>
    ));
  }

  render() {
    return (
      <div className={styles.HomeContainer}>
        <Avatar
          size='large'
          className={styles.Avatar}
          onClick={() => this.props.history.push('/profile')}
        >
          {this.props.current_user.data.first_name}
        </Avatar>
        <Title level={3} style={{ textAlign: 'center' }}>Intellian Intro Text + Image</Title>
        <div className={styles.CardContainer}>
          {this.renderMenuCard()}
        </div>
      </div>
    );
  }
}

function mapStateToProps({ current_user }) {
  return {
    current_user
  };
}

export default connect(mapStateToProps, { selectModule })(Home);