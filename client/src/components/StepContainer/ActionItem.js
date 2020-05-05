import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Button, Input } from 'antd';
import { addAction, changeActionInput, deleteAction } from '../../actions';
import styles from './StepContainer.module.css';

class ActionItem extends Component {
  render() {
    return (
      <div className={`${styles.ActionContainer} ${styles.FadeIn}`}>
        <Input
          className={styles.ActionInput}
          disabled={this.props.type === 'VIEW' && !this.props.isModifying}
          value={this.props.title}
          onChange={e => {
            // this.props.onTaskActionInputChange(e.target.value, this.props.actionSequence, this.props.taskSequence, this.props.stepSequence);
            this.props.changeActionInput(e.target.value, this.props.actionSequence, this.props.taskSequence, this.props.stepSequence);
          }}
        />
        {(this.props.type === 'CREATE' || (this.props.type === 'VIEW' && this.props.isModifying)) && (
          <div className={styles.ActionBtns}>
            <Button
              className={styles.ActionAddBtn}
              ghost
              icon='plus'
              shape='circle'
              size='small'
              type='primary'
              onClick={() => {
                // this.props.onTaskActionAdd(this.props.stepSequence, this.props.taskSequence, this.props.actionSequence);
                this.props.addAction(this.props.stepSequence, this.props.taskSequence, this.props.actionSequence);
              }}
            />
            <Button
              ghost
              icon='minus'
              shape='circle'
              size='small'
              type='danger'
              onClick={() => {
                // this.props.onTaskActionDelete(this.props.stepSequence, this.props.taskSequence, this.props.actionIndex);
                this.props.deleteAction(this.props.stepSequence, this.props.taskSequence, this.props.actionIndex);
              }}
            />
          </div>
        )}
      </div>
    );
  }
}

export default connect(null, { addAction, changeActionInput, deleteAction })(ActionItem);