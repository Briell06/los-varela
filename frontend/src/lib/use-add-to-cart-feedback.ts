import { useCallback, useEffect, useRef, useState } from "react";

const FEEDBACK_DURATION_MS = 1300;

export function useAddToCartFeedback() {
	const [feedbackCount, setFeedbackCount] = useState(0);
	const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

	const triggerFeedback = useCallback(() => {
		setFeedbackCount((count) => count + 1);

		if (timeoutRef.current) {
			clearTimeout(timeoutRef.current);
		}

		timeoutRef.current = setTimeout(() => {
			setFeedbackCount(0);
			timeoutRef.current = null;
		}, FEEDBACK_DURATION_MS);
	}, []);

	useEffect(() => {
		return () => {
			if (timeoutRef.current) {
				clearTimeout(timeoutRef.current);
			}
		};
	}, []);

	return {
		isAdded: feedbackCount > 0,
		feedbackKey: feedbackCount,
		triggerFeedback,
	};
}
