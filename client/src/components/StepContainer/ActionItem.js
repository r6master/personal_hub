import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Button, Input } from 'antd';
import { addAction, changeActionInput, deleteAction } from '../../actions';
import styles from './StepContainer.module.css';

class ActionItem extends Component {
  renderActionBtn() {
    return (
      <img
        alt='icon'
        className={styles.ActionIcon}
        src={`/icon/${this.props.taskType.toLowerCase()}.png`}
      />
    );
  }

  render() {
    return (
      <div className={styles.ActionContainer}>
        {this.renderActionBtn()}
        <Input
          disabled={this.props.isReport}
          onChange={e => this.props.changeActionInput(e.target.value, this.props.actionSequence, this.props.taskSequence, this.props.stepSequence)}
          placeholder='title'
          value={this.props.title || this.props.result}
        />
        {(this.props.guide_mode === 'CREATE' || (this.props.guide_mode === 'VIEW' && this.props.is_modifying)) && (
          <div className={styles.ActionBtns}>
            {this.props.multiple && (
              <Button
                ghost
                className={styles.ActionAddBtn}
                icon='plus'
                shape='circle'
                size='small'
                type='primary'
                onClick={() => this.props.addAction(this.props.stepSequence, this.props.taskSequence, this.props.actionSequence)}
              />
            )}
            <Button
              ghost
              icon='close'
              shape='circle'
              size='small'
              type='danger'
              onClick={() => this.props.deleteAction(this.props.stepSequence, this.props.taskSequence, this.props.actionIndex)}
            />
          </div>
        )}
      </div>
    );
  }
}

function mapStateToProps({ guide_mode, is_modifying }) {
  return {
    guide_mode,
    is_modifying
  };
}

export default connect(mapStateToProps, { addAction, changeActionInput, deleteAction })(ActionItem);