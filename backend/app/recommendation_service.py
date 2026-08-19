
#personalized recommendation service 
def get_recommendation(
    report,
    food_name,
    nutrition
):

    uric_acid = False
    proteinuria = False
    reduced_egfr = False

    if report:

        for indicator in report["indicators"]:

            name = indicator["name"]

            status = indicator["status"]

            if name == "Uric Acid (UA)" and status == "High":
                uric_acid = True

            elif name == "Urine Protein" and status == "Abnormal":
                proteinuria = True

            elif name == "eGFR" and status == "Low":
                reduced_egfr = True

    purine = nutrition.get("purine")

    recommendation = {
        "recommendedPortion": "150-200 g",

        "frequency": "3-4 times/week",

        "limitAdvice": "Suitable for regular consumption.",

        "personalizedReason":
            "The food contains a relatively low amount of purine."
    }

    if purine == "High":

        recommendation = {
            "recommendedPortion": "80-100 g",

            "frequency": "1-2 times/week",

            "limitAdvice":
                "Reduce the portion size and avoid excessive intake.",

            "personalizedReason":
                "This food contains a relatively high amount of purine."
        }

    if uric_acid:

        recommendation["limitAdvice"] += (
            " Avoid drinking the broth."
        )

        recommendation["personalizedReason"] += (
            " Your medical report shows elevated uric acid."
        )

    if proteinuria:

        recommendation["personalizedReason"] += (
            " Proteinuria was detected in your report."
        )

    if reduced_egfr:

        recommendation["personalizedReason"] += (
            " Your eGFR is below the normal range."
        )

    return recommendation
    

        
    