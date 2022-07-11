import * as React from 'react';
import axios from 'axios';
import { authorizeRequest } from '../../../utils/token';
import SelectBaseFrame from './BaseFrame';
import { setPlans, resetPlans } from '../../../actions';
import { useDispatch, useSelector } from 'react-redux';

const Plan = props => {
    const { onClick, planID, disabled } = props;
    const dispatch = useDispatch();
    const plans = useSelector(state => state.plans.plans);
    const [planList, setPlanList] = React.useState([]);

    React.useEffect(async () => {
        fetchPlan();
        return () => {
            dispatch(resetPlans());
        };
    }, []);

    React.useEffect(async () => {
        if (plans && plans.length > 0) {
            setPlanList(
                plans.map(element => {
                    return {
                        type: element.id,
                        name: element.name.charAt(0).toUpperCase() + element.name.slice(1),
                    };
                }),
            );
        }
    }, [plans]);

    const fetchPlan = async () => {
        const request = await axios.get(`/api/plans`, authorizeRequest());
        const { is_success, result } = request.data;
        if (is_success) {
            dispatch(setPlans(result));
        }
    };

    const handleClick = (optionType, value) => {
        onClick(optionType, value);
    };

    return (
        <>
            {planList.length > 0 && (
                <div className="OptionFrame">
                    <SelectBaseFrame
                        disabled={disabled}
                        title="Content Type"
                        width="10rem"
                        height="2.25rem"
                        item={planList}
                        icon={null}
                        onClick={handleClick}
                        optionType="plan_id"
                        activateOption={planID}
                    />
                </div>
            )}
        </>
    );
};

export default Plan;
