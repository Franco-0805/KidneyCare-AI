import SectionCard from "../components/SectionCard";
import { useState } from "react";
import { useReport } from "../context/ReportContext";
import { apiUrl } from "../api";

export default function DietAnalysis() {
  const { report } = useReport();

  const [foodFile, setFoodFile] = useState(null);
  const [foodPreview, setFoodPreview] = useState(null);
  const [foodResult, setFoodResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function handleFoodImage(event) {
    const file = event.target.files[0];

    if (!file) return;

    setFoodFile(file);
    setFoodResult(null);
    setError("");

    const previewUrl = URL.createObjectURL(file);
    setFoodPreview(previewUrl);
  }

  async function analyzeFood() {
    if (!foodFile) return;

    setLoading(true);
    setError("");

    try {
      const token = localStorage.getItem("access_token");

      if (!token) {
        setError("Please sign in before analyzing food.");
        return;
      }

      const formData = new FormData();
      formData.append("file", foodFile);
      
      if (report) {
      formData.append(
       "report",
      JSON.stringify(report)
       );

}

      const response = await fetch(
        apiUrl("/api/diet/analyze"),
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        }
      );

      const data = await response.json();

      console.log("Diet response status:", response.status);
      console.log("Diet response data:", data);

      if (!response.ok) {
        const errorMessage =
          typeof data.detail === "string"
            ? data.detail
            : "Unable to analyze this food image.";

        setError(errorMessage);
        return;
      }

      setFoodResult(data);
    } catch (err) {
      console.error("Food analysis error:", err);

      setError("Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ display: "grid", gap: 22 }}>
      {/* =========================================
          Food Image Upload
      ========================================== */}
      <SectionCard>
        <h3 className="section-title">
          Food Image Analysis
        </h3>

        <p
          className="small muted"
          style={{
            marginTop: 8,
            lineHeight: 1.6,
          }}
        >
          Upload a food image to identify the food,
          ingredients, cooking method, visible fat level,
          and estimated serving size.
        </p>

        <label
          className="upload-box"
          style={{
            marginTop: 18,
            minHeight: 220,
          }}
        >
          <input
            type="file"
            accept=".jpg,.jpeg,.png"
            style={{ display: "none" }}
            onChange={handleFoodImage}
          />

          {foodPreview ? (
            <>
              <img
                src={foodPreview}
                alt="Food preview"
                style={{
                  maxWidth: "100%",
                  maxHeight: 280,
                  borderRadius: 12,
                  objectFit: "contain",
                }}
              />

              {foodFile && (
                <div
                  className="small muted"
                  style={{ marginTop: 10 }}
                >
                  {foodFile.name}
                </div>
              )}
            </>
          ) : (
            <>
              <div style={{ fontSize: 34 }}>
                ↑
              </div>

              <div
                style={{
                  fontWeight: 700,
                  marginTop: 10,
                }}
              >
                Drop a food image here
              </div>

              <div
                className="small muted"
                style={{ marginTop: 5 }}
              >
                or click to browse
              </div>
            </>
          )}
        </label>

        <button
          className="btn btn-primary"
          style={{
            width: "100%",
            marginTop: 16,
          }}
          disabled={!foodFile || loading}
          onClick={analyzeFood}
        >
          {loading
            ? "Analyzing Food..."
            : "Analyze Food"}
        </button>

        {error && (
          <div
            className="callout callout-amber"
            style={{ marginTop: 16 }}
          >
            <strong>
              Unable to analyze this image
            </strong>

            <div
              className="small"
              style={{ marginTop: 6 }}
            >
              {error}
            </div>
          </div>
        )}
      </SectionCard>

      {/* =========================================
          Health Context
      ========================================== */}
      <SectionCard>
        <h3 className="section-title">
          Health Context
        </h3>

        {report ? (
          <>
            <div className="callout callout-blue">
              A medical report is currently selected.
            </div>

            <div
              className="small muted"
              style={{
                marginTop: 10,
                lineHeight: 1.6,
              }}
            >
              Food recommendations can be personalized
              using your latest selected medical report.
            </div>
          </>
        ) : (
          <>
            <div className="callout callout-amber">
              No medical report is currently selected.
            </div>

            <div
              className="small muted"
              style={{
                marginTop: 10,
                lineHeight: 1.6,
              }}
            >
              Food analysis can still be performed, but
              personalized recommendations are not yet available.
            </div>
          </>
        )}
      </SectionCard>

      {/* =========================================
          Analysis Result
      ========================================== */}
      {foodResult && (
        <>
          {/* Food Vision Analysis */}
          <SectionCard>
            <h3 className="section-title">
              Food Vision Analysis
            </h3>

            <div style={{ marginTop: 18 }}>
              <div className="small muted">
                Detected Food
              </div>

              <div
                style={{
                  fontSize: 22,
                  fontWeight: 800,
                  marginTop: 4,
                }}
              >
                {foodResult.foodName}
              </div>

              {typeof foodResult.confidence === "number" && (
                <div
                  className="small muted"
                  style={{ marginTop: 6 }}
                >
                  AI confidence: {Math.round(foodResult.confidence * 100)}%
                  {" · "}Please verify the result before using the dietary advice.
                </div>
              )}

              {foodResult.dataType === "ai_estimate" && (
                <div
                  className="callout callout-amber"
                  style={{ marginTop: 12 }}
                >
                  <strong>AI-estimated nutrition</strong>
                  <div
                    className="small"
                    style={{ marginTop: 6 }}
                  >
                    {foodResult.nutritionNote ||
                      "Values are estimated for a typical serving and may vary by recipe and portion size."}
                  </div>
                </div>
              )}

              <div
                className="small muted"
                style={{ marginTop: 6 }}
              >
                Category:{" "}
                {foodResult.category ?? "Unknown"}
              </div>
            </div>

            <div style={{ marginTop: 18 }}>
              <div
                style={{
                  fontWeight: 700,
                }}
              >
                Ingredients
              </div>

              <div style={{ marginTop: 8 }}>
                {foodResult.ingredients?.length > 0 ? (
                  foodResult.ingredients.map(
                    (ingredient) => (
                      <div
                        key={ingredient}
                        className="small"
                        style={{ marginTop: 4 }}
                      >
                        • {ingredient}
                      </div>
                    )
                  )
                ) : (
                  <div className="small muted">
                    No ingredients detected.
                  </div>
                )}
              </div>
            </div>

            <div
              className="grid-even"
              style={{ marginTop: 18 }}
            >
              <div className="callout callout-blue">
                <div
                  style={{
                    fontWeight: 700,
                  }}
                >
                  Cooking Method
                </div>

                <div style={{ marginTop: 6 }}>
                  {foodResult.cookingMethod ??
                    "Unknown"}
                </div>
              </div>

              <div className="callout callout-amber">
                <div
                  style={{
                    fontWeight: 700,
                  }}
                >
                  Visible Fat Level
                </div>

                <div style={{ marginTop: 6 }}>
                  {foodResult.visibleFatLevel ??
                    "Unknown"}
                </div>
              </div>

              <div className="callout callout-blue">
                <div
                  style={{
                    fontWeight: 700,
                  }}
                >
                  Estimated Serving
                </div>

                <div style={{ marginTop: 6 }}>
                  {foodResult.servingSize ??
                    "Unknown"}
                </div>
              </div>
            </div>
          </SectionCard>

          {/* Kidney-related Nutrition */}
          <SectionCard>
            <h3 className="section-title">
              Kidney-related Nutrition
            </h3>

            <p
              className="small muted"
              style={{
                marginTop: 8,
                lineHeight: 1.6,
              }}
            >
              These values are used later to generate
              kidney-focused dietary recommendations.
            </p>

            <div
              className="grid-even"
              style={{ marginTop: 16 }}
            >
              <div className="callout callout-amber">
                <div
                  style={{
                    fontWeight: 700,
                  }}
                >
                  Purine
                </div>

                <div style={{ marginTop: 6 }}>
                  {foodResult.purine ?? "Unknown"}
                </div>
              </div>

              <div className="callout callout-blue">
                <div
                  style={{
                    fontWeight: 700,
                  }}
                >
                  Protein
                </div>

                <div style={{ marginTop: 6 }}>
                  {foodResult.protein ?? "Unknown"}
                </div>
              </div>

              <div className="callout callout-amber">
                <div
                  style={{
                    fontWeight: 700,
                  }}
                >
                  Sodium
                </div>

                <div style={{ marginTop: 6 }}>
                  {foodResult.sodium ?? "Unknown"}
                </div>
              </div>

              <div className="callout callout-blue">
                <div
                  style={{
                    fontWeight: 700,
                  }}
                >
                  Potassium
                </div>

                <div style={{ marginTop: 6 }}>
                  {foodResult.potassium ?? "Unknown"}
                </div>
              </div>

              <div className="callout callout-blue">
                <div
                  style={{
                    fontWeight: 700,
                  }}
                >
                  Phosphorus
                </div>

                <div style={{ marginTop: 6 }}>
                  {foodResult.phosphorus ?? "Unknown"}
                </div>
              </div>
            </div>
          </SectionCard>

          {/* General Nutrition */}
          <SectionCard>
            <h3 className="section-title">
              General Nutrition
            </h3>

            <div
              className="grid-even"
              style={{ marginTop: 16 }}
            >
              <div className="callout callout-blue">
                <div
                  style={{
                    fontWeight: 700,
                  }}
                >
                  Calories
                </div>

                <div style={{ marginTop: 6 }}>
                  {foodResult.calories ?? "Unknown"}
                </div>
              </div>

              <div className="callout callout-blue">
                <div
                  style={{
                    fontWeight: 700,
                  }}
                >
                  Fat
                </div>

                <div style={{ marginTop: 6 }}>
                  {foodResult.fat ?? "Unknown"}
                </div>
              </div>

              <div className="callout callout-blue">
                <div
                  style={{
                    fontWeight: 700,
                  }}
                >
                  Carbohydrates
                </div>

                <div style={{ marginTop: 6 }}>
                  {foodResult.carbohydrates ??
                    "Unknown"}
                </div>
              </div>

              <div className="callout callout-blue">
                <div
                  style={{
                    fontWeight: 700,
                  }}
                >
                  Sugar
                </div>

                <div style={{ marginTop: 6 }}>
                  {foodResult.sugar ?? "Unknown"}
                </div>
              </div>

              <div className="callout callout-blue">
                <div
                  style={{
                    fontWeight: 700,
                  }}
                >
                  Fiber
                </div>

                <div style={{ marginTop: 6 }}>
                  {foodResult.fiber ?? "Unknown"}
                </div>
              </div>
            </div>
          </SectionCard>

          {/* Personalized Recommendation */}
          <SectionCard>
            <h3 className="section-title">
              Personalized Recommendation
            </h3>

            {!report && (
              <div
                className="callout callout-amber"
                style={{ marginTop: 12 }}
              >
                Select or analyze a medical report to
                enable personalized dietary advice.
              </div>
            )}

            <div
              className="grid-even"
              style={{ marginTop: 16 }}
            >
              <div className="callout callout-blue">
                <div
                  style={{
                    fontWeight: 700,
                  }}
                >
                  Recommended Portion
                </div>

                <div style={{ marginTop: 6 }}>
                  {foodResult.recommendedPortion ??
                    "Not generated yet"}
                </div>
              </div>

              <div className="callout callout-blue">
                <div
                  style={{
                    fontWeight: 700,
                  }}
                >
                  Suggested Frequency
                </div>

                <div style={{ marginTop: 6 }}>
                  {foodResult.frequency ??
                    "Not generated yet"}
                </div>
              </div>
            </div>

            <div
              className="callout callout-amber"
              style={{ marginTop: 16 }}
            >
              <div
                style={{
                  fontWeight: 700,
                }}
              >
                Limit Advice
              </div>

              <div
                className="small"
                style={{
                  marginTop: 7,
                  lineHeight: 1.6,
                }}
              >
                {foodResult.limitAdvice ??
                  "Not generated yet"}
              </div>
            </div>

            <div
              className="callout callout-blue"
              style={{ marginTop: 16 }}
            >
              <div
                style={{
                  fontWeight: 700,
                }}
              >
                Personalized Reason
              </div>

              <div
                className="small"
                style={{
                  marginTop: 7,
                  lineHeight: 1.6,
                }}
              >
                {foodResult.personalizedReason ??
                  "Not generated yet"}
              </div>
            </div>
          </SectionCard>
        </>
      )}
    </div>
  );
}
