import io

import qrcode
import requests
import streamlit as st

LOCAL_IP = "10.93.178.6"
BACKEND_URL = "http://10.93.178.6:8000"
FRONTEND_URL = "http://10.93.178.6:8501"

st.set_page_config(page_title="LabCast AI", page_icon="🧪", layout="wide")
st.title("LabCast AI")

if "chat_history" not in st.session_state:
    st.session_state.chat_history = []

# Auto refresh every 2 seconds for live dashboard updates.
st.markdown("<meta http-equiv='refresh' content='2'>", unsafe_allow_html=True)

qr = qrcode.make(FRONTEND_URL)
buffer = io.BytesIO()
qr.save(buffer, format="PNG")
buffer.seek(0)

st.markdown("### Scan To Open On Phone")
st.image(buffer, caption=FRONTEND_URL, width=180)

left_col, right_col = st.columns([2, 1])

with left_col:
    st.subheader("Chat")

    for item in st.session_state.chat_history:
        role = item.get("role", "assistant")
        text = item.get("content", "")
        with st.chat_message(role):
            st.markdown(text)

    prompt = st.chat_input("Type your message...")
    if prompt:
        st.session_state.chat_history.append({"role": "user", "content": prompt})

        try:
            response = requests.post(
                f"{BACKEND_URL}/chat",
                json={"message": prompt},
                timeout=60,
            )
            data = response.json()
        except Exception as ex:
            data = {"reply": f"Request failed: {ex}", "state": {}}

        reply = data.get("reply", "")
        state_data = data.get("state", {})
        status_line = (
            f"\n\nStep: {state_data.get('step', 'N/A')} | "
            f"Progress: {state_data.get('progress', 'N/A')}% | "
            f"Status: {state_data.get('status', 'N/A')}"
        )

        st.session_state.chat_history.append(
            {"role": "assistant", "content": f"{reply}{status_line}"}
        )
        st.rerun()

with right_col:
    st.subheader("Dashboard")

    try:
        state_response = requests.get(f"{BACKEND_URL}/state", timeout=20)
        state_data = state_response.json() if state_response.status_code == 200 else {}
    except Exception as ex:
        state_data = {}
        st.error(f"State fetch failed: {ex}")

    step = state_data.get("step", 1)
    progress = int(state_data.get("progress", 0)) if str(state_data.get("progress", 0)).isdigit() else 0
    status = state_data.get("status", "Running")

    st.metric("Step", step)
    st.progress(max(0, min(progress, 100)))
    st.write(f"Progress: {progress}%")
    st.write(f"Status: {status}")
    st.caption(f"Backend: {BACKEND_URL}")
