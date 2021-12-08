import React, { useEffect, useState } from "react"
import { useDispatch, useSelector } from "react-redux"
import { fetchCompanyList, fetchSystemUsageData } from "../../actions";
import CompanyFilterDropdown from "../CompanyFilterDropdown";
import Typography from '@mui/material/Typography';
import Loader from "../Loader";
import { BorderLinearProgress, BorderLinearProgressRed, UsageDatePicker, UsageLabel, UsagePercent } from "./UsageStyles";
import styles from './Usage.module.css'
import { TextField } from "@mui/material";
import AdapterDateFns from '@mui/lab/AdapterDateFns';
import LocalizationProvider from '@mui/lab/LocalizationProvider';
import DesktopDatePicker from '@mui/lab/DesktopDatePicker';
import 'chart.js/auto';

import { getDaysInMonth, getMonth } from "date-fns";
import UsageBarChart from "./UsageBarChart";

// mock data
const systemUsage = {
    storage:{current: (201990338/(1024**3)).toFixed(2) ,max:10},
    streaming:{current: Math.floor(Math.random()*100),max:100},
    guide:{current:20,max:100},
    user:{current: 100,max:100},
}

const CompanyUsage = () => {
    // const [value, setValue] = useState(new Date())
    const [date, setDate] = useState(new Date())
    // const handleChange = (newValue) => {
    //     setValue(newValue);
    //   };

    const dispatch = useDispatch();


const companyList = useSelector(state => state.companies.data);
const currentUser = useSelector(state => state.current_user.data);
// const systemUsage = useSelector(state => state.system_usage.data);

const handleSelect = id => dispatch(fetchSystemUsageData(id,null))

useEffect(()=>{
    const fetchData = async () => {
        if(!currentUser) return;
        if(currentUser.is_system_admin){
            const request = await dispatch(fetchCompanyList())
            
        } 
    }
    fetchData()

},[dispatch,currentUser])

useEffect(()=>{
    console.log("usage",systemUsage)
    console.log('user',currentUser)
},[systemUsage])

return (
    <div className={styles.Container}>
        {currentUser.is_system_admin && !companyList.length ? (
           <Loader delay={1000} height='100%' tip=''/> 
        ): (
            <>
            <CompanyFilterDropdown companyList={companyList} onSelect={handleSelect}/>
            {Object.keys(systemUsage).map((item,index)=>{
                const getLabel = () => {
                    if (item === 'storage') {
                      return `Storage`;
                    } else if (item === 'streaming') {
                      return `Streaming`;
                    } else if (item === 'guide'){
                        return `Guide`
                    }else {
                      return `User`
                  }
                };
                const getPercentage = () => {
                    if(item === 'storage'){
                        return (`${(systemUsage[item].current/10) * 100}% (${systemUsage[item].current}GB of ${systemUsage[item].max}) used`);
                    } else if (item === 'streaming'){
                        return (`${(systemUsage[item].current/100) * 100}% (${systemUsage[item].current}min of ${systemUsage[item].max}) used`);
                    } else if (item === 'guide'){
                        return (`${(systemUsage[item].current/100) * 100}% (${systemUsage[item].current}ea of ${systemUsage[item].max}) used`);
                    } else {
                        return (`${(systemUsage[item].current/100) * 100}% (${systemUsage[item].current}ea of ${systemUsage[item].max}) used`);
                    }
                }
                return (<div className={styles.ProgressContainer} key={index}>
                    <Typography variant='subtitle1' style={UsageLabel}>{getLabel()}</Typography>
                    {systemUsage[item].current < 80 ? <BorderLinearProgress variant="determinate" value={systemUsage[item].current}/> 
                    :<BorderLinearProgressRed variant="determinate" value={systemUsage[item].current} />
                }
                   <Typography variant='caption' style={UsagePercent}>{getPercentage()}</Typography>
                </div>)
            })}

        <div className={styles.ChartContainer}>
            <div className={styles.ChartHeader}>
            <LocalizationProvider dateAdapter={AdapterDateFns}>
            <Typography variant='subtitle1' style={UsageLabel}>Space</Typography>
            <DesktopDatePicker
                label="Date"
                views={['month', 'year']}
                value={date}
                inputFormat='yyyy-MM'
                onChange={(newValue) => { 
                setDate(newValue);
                
                }}
                renderInput={(params) => <TextField {...params} />}
            />
            </LocalizationProvider>
            </div>
            <div className={styles.Chart}>
            <UsageBarChart month={getDaysInMonth(date)}/>
            </div>
        </div>
            </>
        )}
        
    </div>
)

}

export default CompanyUsage

