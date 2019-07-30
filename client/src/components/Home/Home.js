import React, { Component } from 'react';
import { connect } from 'react-redux';
import ReactLoading from 'react-loading';
import { FaCrown } from 'react-icons/fa';
import Fade from 'react-fade-in';
import FileList from '../FileList/FileList';
import FileData from '../FileData/FileData';
import { fetchFileList } from '../../actions';
import styles from './Home.module.css';

class Home extends Component {
  state = {
    typeId: '9d3447fc-e4b5-4687-9f69-017cdee3a7b8'
  };

  componentDidMount() {
    this.props.fetchFileList(this.state.typeId);
  }

  componentDidUpdate(prevProps, prevState) {
    if (this.state.typeId !== prevState.typeId) {
      this.props.fetchFileList(this.state.typeId);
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

  renderTypeIdBtn() {
    const btnData = [
      { id: 1, name: 'Model List', typeId: '9d3447fc-e4b5-4687-9f69-017cdee3a7b8' },
      { id: 2, name: 'Guide List', typeId: '651dfce3-7412-4982-b4de-0fcf27036609' },
      { id: 3, name: 'Image List', typeId: 'be3cda23-f2cc-4c33-9e40-10a6ffac5977' },
    ];

    return btnData.map(({ typeId, name }) => (
      <button
        key={typeId}
        className='btn btn-sm btn-primary ml-2'
        onClick={() => this.setState({ typeId })}
      >
        {name}
      </button>
    ));
  }

  renderJumbotron() {
    const { data: { first_name, role } } = this.props.current_user;

    if (!first_name) {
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
            {this.renderTypeIdBtn()}
          </div>
          <button className='btn btn-sm btn-success mt-3'>
            <input type='file' className='form-control-file' id='exampleInputFile' aria-describedby='fileHelp' />
          </button>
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