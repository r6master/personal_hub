import React, { Component } from 'react';
import { connect } from 'react-redux';
import ReactLoading from 'react-loading';
import { FaCrown } from 'react-icons/fa';
import Fade from 'react-fade-in';
import FileList from '../FileList/FileList';
import FileData from '../FileData/FileData';
import FileUpload from '../FileUpload/FileUpload';
import { fetchFileList } from '../../actions';
import styles from './Home.module.css';

class Home extends Component {
  state = {
    type_id: '9d3447fc-e4b5-4687-9f69-017cdee3a7b8'
  };

  componentDidMount() {
    this.props.fetchFileList(this.state.type_id);
  }

  componentDidUpdate(prevProps, prevState) {
    if (this.state.type_id !== prevState.type_id) {
      this.props.fetchFileList(this.state.type_id);
    }
  }

  renderLoader() {
    const { is_fetching } = this.props.file_list;

    if (is_fetching) {
      return (
        <div className={styles.LoaderContainer}>
          <ReactLoading
            type='spinningBubbles'
            color='black'
            height={100}
            width={50}
          />
        </div>
      );
    }
    return null;
  }

  rendertype_idBtn() {
    const btnData = [
      { id: 1, name: 'Model List', type_id: '9d3447fc-e4b5-4687-9f69-017cdee3a7b8' },
      { id: 2, name: 'Guide List', type_id: '651dfce3-7412-4982-b4de-0fcf27036609' },
      { id: 3, name: 'Image List', type_id: 'be3cda23-f2cc-4c33-9e40-10a6ffac5977' },
    ];

    return btnData.map(({ type_id, name }) => (
      <button
        key={type_id}
        className='btn btn-sm btn-primary ml-2'
        onClick={() => this.setState({ type_id })}
      >
        {name}
      </button>
    ));
  }

  renderJumbotron() {
    const { data: { first_name, role } } = this.props.current_user;

    if (first_name === undefined) {
      return null;
    }

    return (
      <Fade>
        <div className={`jumbotron ${styles.Intro} mt-3`}>
          <h1>{role === 'admin' ? <FaCrown /> : null}</h1>
          <h1>Welcome, {first_name}</h1>
          <a href='/api/logout' className='btn btn-sm btn-danger mt-3'>Logout</a>
          <hr className='my-4'></hr>
          <div>
            {this.rendertype_idBtn()}
          </div>
          <FileUpload />
        </div>
      </Fade>
    );
  }

  render() {
    return (
      <div className='container'>
        {this.renderJumbotron()}
        {this.renderLoader()}
        <div className='row'>
          <FileList />
          <FileData />
        </div>
      </div>
    );
  }
}

const mapStateToProps = ({ current_user, file_list }) => {
  return {
    current_user,
    file_list
  };
};

export default connect(mapStateToProps, { fetchFileList })(Home);