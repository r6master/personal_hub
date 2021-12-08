import React from "react"
import { Bar } from "react-chartjs-2";

// mock data
const space = [{day:1,users:10},{day:2,users:5},{day:6,users:17},{day:16,users:20},{day:28,users:2}]

const spaceData = space.map((data)=>{
return {x:data.day,y:data.users} 
})

  export const options = {
    plugins: {
        legend: {
          display: false
        }
      },
      responsive:false
}

const UsageBarChart = ({month}) => {
    const daysInMonth = [...Array(month+1).keys()].slice(1);
    const data = {
        labels: daysInMonth,
        datasets: [
          {
            backgroundColor: 'rgba(255,99,132,0.2)',
            borderColor: 'rgba(255,99,132,1)',
            borderWidth: 1,
            hoverBackgroundColor: 'rgba(255,99,132,0.4)',
            hoverBorderColor: 'rgba(255,99,132,1)',
            data: spaceData
            // data: [{x:1,y:20},{x:2,y:10},{x:3,y:40},{x:4,y:60}]
          }
        ]
      };


    return (
        <Bar
            data={data}
            width={1000}
            height={200}
            options={options}
        />
    )
}

export default UsageBarChart



