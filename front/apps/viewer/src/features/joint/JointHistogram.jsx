import React, { useRef, useEffect, useState, useMemo } from 'react';
import * as echarts from 'echarts';
import { useSelector } from 'react-redux';

/**
 * 조인트 히스토그램 컴포넌트 (ECharts 사용)
 * @param {{jointIndex: number, jointName: string}} props 
 */
export default function JointHistogram({ jointIndex, jointName }) {
    const chartRef = useRef(null);
    const [chartInstance, setChartInstance] = useState(null);

    // Redux Store에서 히스토그램 데이터와 상태를 가져옵니다.
    const { histograms, BIN_SIZE } = useSelector((state) => state.joint);

    // =======================================================
    // 1. 데이터 변환 로직 (50Hz로 계산됨)
    // =======================================================
    const computedData = useMemo(() => {
        const histDataObj = histograms[jointIndex].data;

        const sortedBins = Object.keys(histDataObj)
            .map(Number)
            .sort((a, b) => a - b);

        const currentBins = [];
        const currentCounts = []; // ⭐ 카운트 (개수) 저장용 임시 배열
        let totalCount = 0; // ⭐ 전체 카운트 합계

        sortedBins.forEach(binStartNumber => {
            const binKey = binStartNumber.toFixed(1);
            currentBins.push(binKey);

            // 데이터는 이미 카운트 (개수)입니다.
            const count = histDataObj[binKey];
            currentCounts.push(count);

            // ⭐ 전체 카운트 합계 계산
            totalCount += count;
        });

        const currentPercentages = [];
        let localMaxPercentage = 0;

        // ⭐ 각 빈의 백분율 계산
        currentCounts.forEach(count => {
            let percentage = 0;
            if (totalCount > 0) {
                // (해당 빈의 카운트 / 전체 카운트) * 100
                percentage = (count / totalCount) * 100;
            }

            // toFixed(2)로 정확하게 전달 (백분율이므로 소수점 둘째 자리까지)
            currentPercentages.push(percentage.toFixed(2));

            if (percentage > localMaxPercentage) {
                localMaxPercentage = percentage;
            }
        });

        return {
            bins: currentBins,
            // ⭐ counts 필드에 백분율 데이터를 넣습니다.
            counts: currentPercentages,
            // ⭐ maxCount 필드에 최대 백분율을 넣습니다.
            maxCount: localMaxPercentage,
            BIN_SIZE,
            // ⭐ 툴팁에 사용할 수 있도록 전체 카운트도 추가합니다.
            totalCount: totalCount
        };
    }, [histograms, jointIndex, BIN_SIZE]);

    // =======================================================
    // 2. ⭐ 데이터 최신화 Ref 및 렌더링 주파수 조절
    // =======================================================

    // A. 최신 computedData를 담는 Ref (이것만 50Hz로 업데이트)
    const latestDataRef = useRef(computedData);

    // B. useMemo 결과가 바뀔 때마다 Ref를 업데이트 (50Hz)
    useEffect(() => {
        latestDataRef.current = computedData;
    }, [computedData]);

    // C. 차트 초기화 (마운트 시 1회)
    useEffect(() => {
        const instance = echarts.init(chartRef.current, 'dark');
        setChartInstance(instance);

        return () => {
            instance.dispose();
        };
    }, []);

    // D. ⭐ 렌더링 스로틀링 로직 (100ms마다 실행)
    useEffect(() => {
        if (!chartInstance) return;

        // 100ms마다 실행되는 타이머 설정 (10Hz)
        const intervalId = setInterval(() => {
            const currentData = latestDataRef.current;

            // ⭐ Ref의 데이터가 유효한지 확인
            if (!currentData || currentData.bins.length === 0) {
                // 데이터가 없으면 차트 업데이트를 건너뜁니다.
                return;
            }

            // ⭐ 안전하게 디스트럭처링 (currentData 사용)
            const { bins, counts, maxCount, BIN_SIZE, totalCount } = currentData;
            if (bins.length === 0) return;

            // Y축 최대값 계산
            const yMax = Math.min(100, maxCount > 0 ? maxCount * 1.1 : 10);

            const option = {
                title: { /* ... (생략) ... */ },
                grid: { left: 10, right: 10, bottom: 10, top: 10, containLabel: true },
                animation: true,              // 애니메이션 on/off
                animationDuration: 800,       // 처음 렌더링 속도 (ms)
                animationEasing: "cubicOut",  // 처음 등장 이징
                animationDurationUpdate: 300, // 데이터 변경 시 속도
                animationEasingUpdate: "linear", // 업데이트 이징
                xAxis: {
                    type: 'category',
                    data: bins.map(b => `${b}°`),
                    name: 'Angle (°)',
                    nameLocation: 'middle',
                    nameTextStyle: { color: '#64748B', padding: [10, 0, 0, 0] },
                    axisLabel: {
                        fontSize: 8,
                        color: '#94A3B8',
                        rotate: 45
                    }
                },
                yAxis: {
                    type: 'value',
                    // ⭐ 이름: 사용 빈도 (%)
                    name: 'Usage Frequency (%)',
                    nameTextStyle: { color: '#64748B' },
                    axisLabel: {
                        fontSize: 10,
                        color: '#94A3B8',
                        // ⭐ 포매터: 백분율로 표시
                        formatter: function (value) {
                            return value.toFixed(1) + '%';
                        }
                    },
                    splitLine: { lineStyle: { color: '#334155' } },
                    max: yMax
                },
                tooltip: {
                    trigger: 'axis',
                    formatter: function (params) {
                        const dataIndex = params[0].dataIndex;
                        const binStart = parseFloat(bins[dataIndex]);
                        const binEnd = binStart + BIN_SIZE;
                        const percentage = parseFloat(params[0].value); // 백분율 값

                        // ⭐ 백분율에 해당하는 실제 카운트 계산
                        const actualCount = Math.round((totalCount * percentage) / 100);

                        return `Joint ${jointName.toUpperCase()} <br/>` +
                            `Angle Range: ${binStart.toFixed(1)}° ~ ${binEnd.toFixed(1)}° <br/>` +
                            `Frequency: ${percentage.toFixed(2)}% <br/>` +
                            `Samples: ${actualCount} (Total: ${totalCount})`; // ⭐ 카운트 표시
                    },
                    backgroundColor: 'rgba(30, 41, 59, 0.8)',
                    textStyle: { color: '#E2E8F0' }
                },
                series: [
                    {
                        name: 'Usage Frequency',
                        type: 'bar',
                        data: counts,
                        itemStyle: { color: '#0EA5E9' }
                    }
                ]
            };

            // 100ms마다 setOption 호출
            chartInstance.setOption(option);

        }, 500);

        // Cleanup: 컴포넌트 언마운트 시 타이머 제거 (매우 중요)
        return () => {
            clearInterval(intervalId);
        };

        // chartInstance만 의존성으로 지정하여, 마운트 시 단 1회만 실행되도록 보장
    }, [chartInstance, jointName]);


    return <div ref={chartRef} style={{ width: '100%', height: '300px' }} />;
}